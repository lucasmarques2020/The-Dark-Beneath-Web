// "TDB Licenças" — interface gráfica local da administração das licenças (empacotada como AppImage por
// scripts/admin/empacotar_appimage.sh). Mesma lógica da linha de comando (../core.ts).
//
// Segurança da interface:
// - escuta só em 127.0.0.1, numa porta livre sorteada pelo sistema;
// - cada abertura gera um token aleatório (256 bits) que vai no fragmento da URL (#t=…, não sai do navegador) e é
//   exigido no cabeçalho X-TDB-Token de toda chamada à API (comparação em tempo constante);
// - confere Host (contra DNS rebinding) e Origin; só aceita JSON pequeno;
// - CSP fechada (sem scripts inline, sem rede externa); nada é enviado para fora do computador;
// - a senha da chave só passa pela memória durante a assinatura; nada de senha ou chave privada é gravado em log;
// - encerra sozinho após 30 minutos sem uso, ou pelo botão "Encerrar".

import { randomBytes, timingSafeEqual } from "node:crypto";
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PERMISSIONS } from "../../../shared/security/protocol.ts";
import {
  AdminError, HOME, MAX_DAYS, MIN_PASSPHRASE, activeKid, checkRequest, createIssuerKey, grantLicense, homeWarnings,
  licenseCode, loadRegistry, publicJwks, revokeLicense, revokedIds, stateOf, validityFromDays, validityUntil,
} from "../core.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const TOKEN = randomBytes(32).toString("base64url");
const IDLE_MS = 30 * 60 * 1000;
const MAX_BODY = 16 * 1024;

// Os recursos ficam em recursos/ no AppImage; rodando do projeto (npm run access:app), vêm das pastas originais.
const ROOT = join(HERE, "..", "..", "..");
const STATIC: Record<string, { files: string[]; type: string }> = {
  "/": { files: [join(HERE, "pagina.html")], type: "text/html; charset=utf-8" },
  "/app.js": { files: [join(HERE, "app.js")], type: "text/javascript; charset=utf-8" },
  "/app.css": { files: [join(HERE, "app.css")], type: "text/css; charset=utf-8" },
  "/logo.webp": { files: [join(HERE, "recursos/logo.webp"), join(ROOT, "public/images/marca/logo-160.webp")], type: "image/webp" },
  "/fontes/cinzel.woff2": {
    files: [join(HERE, "recursos/cinzel.woff2"), join(ROOT, "node_modules/@fontsource/cinzel/files/cinzel-latin-600-normal.woff2")],
    type: "font/woff2",
  },
  "/fontes/cormorant.woff2": {
    files: [join(HERE, "recursos/cormorant.woff2"), join(ROOT, "node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2")],
    type: "font/woff2",
  },
};

const SECURITY_HEADERS = {
  "Content-Security-Policy":
    "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'; " +
    "base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Cache-Control": "no-store",
  "Cross-Origin-Resource-Policy": "same-origin",
};

let port = 0;
let idleTimer: NodeJS.Timeout | undefined;

function touch(): void {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => shutdown("30 minutos sem uso"), IDLE_MS);
}

function shutdown(reason: string): void {
  console.log(`TDB Licenças encerrado (${reason}).`);
  process.exit(0);
}

function send(res: ServerResponse, status: number, body: string | Buffer, type: string): void {
  res.writeHead(status, { ...SECURITY_HEADERS, "Content-Type": type });
  res.end(body);
}

const json = (res: ServerResponse, status: number, data: unknown) => send(res, status, JSON.stringify(data), "application/json; charset=utf-8");

function tokenOk(req: IncomingMessage): boolean {
  const given = Buffer.from(String(req.headers["x-tdb-token"] ?? ""));
  const expected = Buffer.from(TOKEN);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  if (!String(req.headers["content-type"] ?? "").startsWith("application/json")) throw new AdminError("Pedido inválido.");
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY) throw new AdminError("Pedido grande demais.");
    chunks.push(chunk as Buffer);
  }
  const text = Buffer.concat(chunks).toString("utf8") || "{}";
  const data = JSON.parse(text) as unknown;
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new AdminError("Pedido inválido.");
  return data as Record<string, unknown>;
}

const str = (v: unknown) => (typeof v === "string" ? v : "");

function summary() {
  const registry = loadRegistry();
  return {
    pasta: HOME,
    kid: activeKid(),
    chaves: publicJwks().keys.length,
    licencas: registry.length,
    ativas: registry.filter((r) => stateOf(r) === "ativa").length,
    avisos: homeWarnings(),
    minSenha: MIN_PASSPHRASE,
    maxDias: MAX_DAYS,
    plataformas: PERMISSIONS,
  };
}

const API: Record<string, (body: Record<string, unknown>) => Promise<unknown> | unknown> = {
  estado: () => summary(),
  "criar-chave": async (b) => {
    if (str(b.senha) !== str(b.repetir)) throw new AdminError("As senhas não conferem.");
    const kid = await createIssuerKey(str(b.senha), b.rotacionar === true);
    return { ...summary(), kid };
  },
  conferir: async (b) => {
    const c = await checkRequest(str(b.codigo));
    return { rid: c.rid, jkt: c.jkt, criada: c.createdAt, dias: c.ageDays, anteriores: c.previous };
  },
  emitir: async (b) => {
    const validity = str(b.ate) ? validityUntil(str(b.ate)) : validityFromDays(Number(b.dias));
    const perms = Array.isArray(b.plataformas) ? b.plataformas.map(str) : [];
    const r = await grantLicense({ request: str(b.codigo), passphrase: str(b.senha), validity, perms, nome: str(b.nome), email: str(b.email) });
    return { id: r.id, licenca: r.license, arquivo: r.file, expira: r.expira };
  },
  licencas: () => loadRegistry().map((r) => ({
    id: r.id, nome: r.nome, email: r.email, emitida: r.emitida, expira: r.expira, plataformas: r.permissoes, estado: stateOf(r),
    revogada_em: r.revogada_em, motivo: r.motivo,
  })).reverse(),
  licenca: (b) => {
    const code = licenseCode(str(b.id));
    if (!code) throw new AdminError("O arquivo dessa licença não está na pasta administrativa.");
    return { licenca: code };
  },
  revogar: (b) => {
    const e = revokeLicense(str(b.id), str(b.motivo));
    return { id: e.id, revogadas: revokedIds() };
  },
  publicas: () => ({ jwks: JSON.stringify(publicJwks()), revogadas: revokedIds() }),
  sair: () => {
    setTimeout(() => shutdown("pedido na interface"), 200);
    return { ok: true };
  },
};

const server = createServer(async (req, res) => {
  try {
    // Só o próprio endereço local (impede que um site qualquer chegue aqui por DNS rebinding).
    if (req.headers.host !== `127.0.0.1:${port}`) return send(res, 421, "Host inválido", "text/plain");
    const url = new URL(req.url ?? "/", `http://127.0.0.1:${port}`);
    if (req.method === "GET" && STATIC[url.pathname]) {
      const item = STATIC[url.pathname]!;
      const file = item.files.find((f) => existsSync(f));
      return file ? send(res, 200, readFileSync(file), item.type) : send(res, 404, "Não encontrado", "text/plain");
    }
    const route = url.pathname.startsWith("/api/") ? API[url.pathname.slice(5)] : undefined;
    if (req.method !== "POST" || !route) return send(res, 404, "Não encontrado", "text/plain");
    const origin = req.headers.origin;
    if (origin && origin !== `http://127.0.0.1:${port}`) return json(res, 403, { erro: "Origem não permitida." });
    if (!tokenOk(req)) return json(res, 403, { erro: "Sessão inválida. Abra de novo pelo aplicativo." });
    touch();
    return json(res, 200, await route(await readBody(req)));
  } catch (e) {
    if (e instanceof AdminError) return json(res, 400, { erro: e.message });
    if (e instanceof SyntaxError) return json(res, 400, { erro: "Pedido inválido." });
    console.error("Erro interno:", (e as Error)?.name ?? "Error");
    return json(res, 500, { erro: "Erro interno. Veja o terminal." });
  }
});

server.listen(0, "127.0.0.1", () => {
  const address = server.address();
  port = typeof address === "object" && address ? address.port : 0;
  const url = `http://127.0.0.1:${port}/#t=${TOKEN}`;
  touch();
  console.log("TDB Licenças aberto no navegador. Feche esta janela ou use \"Encerrar\" para sair.");
  console.log(`Se o navegador não abrir, acesse: ${url}`);
  if (process.env.TDB_NO_BROWSER !== "1") {
    const child = spawn("xdg-open", [url], { stdio: "ignore", detached: true });
    child.on("error", () => console.log("Não foi possível abrir o navegador automaticamente."));
    child.unref();
  }
});

process.on("SIGINT", () => shutdown("Ctrl+C"));
process.on("SIGTERM", () => shutdown("sinal do sistema"));
