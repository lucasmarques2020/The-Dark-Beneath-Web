// Administração das licenças pela linha de comando — SÓ no computador do administrador (docs/ADMINISTRACAO_LICENCAS.md).
// A mesma lógica tem uma interface gráfica: o AppImage "TDB Licenças" (scripts/admin/app).
//
//   npm run access:init                              cria a chave administrativa (não sobrescreve uma existente)
//   npm run access:rotate                            cria uma chave NOVA (novo kid) e mantém as antigas para validar
//   npm run access:public-keys [-- --write-site]     mostra o JWKS público (para o Netlify e para o site)
//   npm run access:grant -- --request "TDB-REQ-…" [--expires-in 90d | --expires-at AAAA-MM-DD]
//                           [--perms download:linux-x64] [--name "anotação"] [--email drive@…] [--out arquivo] [--yes]
//   npm run access:list
//   npm run access:inspect -- --id <jti>
//   npm run access:revoke -- --id <jti> [--reason "texto"]
//   npm run access:export-revocations                linha ACCESS_REVOKED_IDS=… para o Netlify
//
// A senha é pedida no terminal (sem eco). TDB_ADMIN_PASSPHRASE existe para automação, mas deixa a senha no ambiente.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { decodeJwt } from "jose";
import { LICENSE_PREFIX, unwrapCode } from "../../shared/security/protocol.ts";
import {
  AdminError, CODE_ROOT, HOME, MIN_PASSPHRASE, activeKid, checkRequest, createIssuerKey, findEntry, grantLicense,
  homeWarnings, licenseCode, loadRegistry, publicJwks, revokeLicense, revokedIds, stateOf, validityFromDays, validityUntil,
} from "./core.ts";

function fail(message: string): never {
  console.error(`\n✖ ${message}`);
  process.exit(1);
}

function args(): { command: string; flags: Map<string, string | true> } {
  const [command = "help", ...rest] = process.argv.slice(2);
  const flags = new Map<string, string | true>();
  for (let i = 0; i < rest.length; i++) {
    const item = rest[i]!;
    if (!item.startsWith("--")) fail(`argumento inesperado: ${item}`);
    const next = rest[i + 1];
    if (next !== undefined && !next.startsWith("--")) {
      flags.set(item.slice(2), next);
      i++;
    } else {
      flags.set(item.slice(2), true);
    }
  }
  return { command, flags };
}

function flag(flags: Map<string, string | true>, name: string): string | undefined {
  const value = flags.get(name);
  return typeof value === "string" ? value : undefined;
}

async function ask(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await rl.question(question)).trim();
  } finally {
    rl.close();
  }
}

/** Lê a senha sem eco (terminal em modo cru). */
async function askHidden(question: string): Promise<string> {
  if (process.env.TDB_ADMIN_PASSPHRASE) return process.env.TDB_ADMIN_PASSPHRASE;
  if (!process.stdin.isTTY) fail("Rode num terminal interativo (a senha é pedida sem eco).");
  process.stdout.write(question);
  return new Promise((resolvePass) => {
    const stdin = process.stdin;
    let value = "";
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    const onData = (chunk: string) => {
      for (const ch of chunk) {
        if (ch === "\r" || ch === "\n") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          process.stdout.write("\n");
          resolvePass(value);
          return;
        }
        if (ch === "\u0003") {
          process.stdout.write("\n");
          process.exit(130);
        }
        if (ch === "\u007f" || ch === "\b") value = value.slice(0, -1);
        else value += ch;
      }
    };
    stdin.on("data", onData);
  });
}

// --- Comandos -------------------------------------------------------------------------------------------------------

async function init(rotate: boolean): Promise<void> {
  const current = activeKid();
  if (current && !rotate) {
    fail(`Já existe uma chave administrativa (kid ${current}). Nada foi sobrescrito.\n  Para criar outra (rotação), use: npm run access:rotate`);
  }
  console.log(`Pasta administrativa: ${HOME}`);
  const pass = await askHidden(`Nova senha da chave (mínimo ${MIN_PASSPHRASE} caracteres): `);
  if ((await askHidden("Repita a senha: ")) !== pass) fail("As senhas não conferem.");
  const kid = await createIssuerKey(pass, rotate);
  console.log(`\n✔ Chave administrativa criada (kid ${kid}).`);
  console.log("  Faça já o BACKUP da pasta inteira num local seguro (docs/ADMINISTRACAO_LICENCAS.md § Backup).");
  console.log("  Depois, publique só a parte pública: npm run access:public-keys -- --write-site");
}

function publicKeys(flags: Map<string, string | true>): void {
  const jwks = publicJwks();
  if (jwks.keys.length === 0) fail("Nenhuma chave pública. Rode: npm run access:init");
  console.log("\nACCESS_ISSUER_PUBLIC_KEY (Netlify, escopo Functions):\n");
  console.log(JSON.stringify(jwks));
  if (flags.has("write-site")) {
    const target = join(CODE_ROOT, "src", "security", "issuer-public-keys.json");
    writeFileSync(target, JSON.stringify(jwks, null, 2) + "\n");
    console.log(`\n✔ Gravado também em ${target} (só chaves públicas; pode ir para o Git).`);
  } else {
    console.log("\nPara o site validar no navegador, rode de novo com --write-site (grava src/security/issuer-public-keys.json).");
  }
}

async function grant(flags: Map<string, string | true>): Promise<void> {
  for (const w of homeWarnings()) console.warn(`⚠ ${w}`);
  const fileArg = flag(flags, "request-file");
  const code = flag(flags, "request") ?? (fileArg ? readFileSync(fileArg, "utf8") : await ask("Cole o código TDB-REQ-…: "));
  const checked = await checkRequest(code);
  const at = flag(flags, "expires-at");
  let validity;
  if (at) validity = validityUntil(at);
  else {
    const match = /^(\d{1,3})d$/.exec(flag(flags, "expires-in") ?? "90d");
    if (!match) fail("--expires-in deve ser 7d, 30d, 90d, 365d ou <N>d.");
    validity = validityFromDays(Number(match[1]));
  }
  const perms = (flag(flags, "perms") ?? "download:linux-x64").split(",");
  const nome = flag(flags, "name") ?? (flags.has("yes") ? "" : await ask("Anotação (nome de quem pediu, só no registro local): "));
  const email = flag(flags, "email") ?? (flags.has("yes") ? "" : await ask("E-mail do Google Drive (só no registro local, opcional): "));
  console.log("\nSolicitação conferida (assinatura válida)");
  console.log(`  Identificador: ${checked.rid}`);
  console.log(`  Criada em    : ${checked.createdAt}${checked.ageDays > 30 ? `  ⚠ há ${checked.ageDays} dias` : ""}`);
  console.log(`  Thumbprint   : ${checked.jkt}`);
  if (checked.previous.length > 0) console.log(`  ⚠ Já há licença(s) para esta chave: ${checked.previous.map((r) => `${r.id} (${r.situacao})`).join(", ")}`);
  console.log(`  Permissões   : ${perms.join(", ")}`);
  console.log(`  Validade     : ${validity.days} dia(s)`);
  if (!flags.has("yes")) {
    const answer = (await ask("\nEmitir esta licença? (s/N) ")).toLowerCase();
    if (answer !== "s" && answer !== "sim") fail("Cancelado. Nada foi emitido.");
  }
  const passphrase = await askHidden("Senha da chave administrativa: ");
  const result = await grantLicense({ request: code, passphrase, validity, perms, nome, email, out: flag(flags, "out") });
  console.log(`\n✔ Licença emitida: ${result.id} (até ${result.expira})`);
  console.log(`  Arquivo: ${result.file}`);
  console.log("  Lembre: compartilhe o arquivo do jogo no Google Drive com o e-mail da pessoa (modo Restrito).");
  console.log("\nCódigo para devolver à pessoa (TDB-LIC-…):\n");
  console.log(result.license);
}

function list(): void {
  const registry = loadRegistry();
  if (registry.length === 0) return void console.log("Nenhuma licença emitida.");
  for (const r of registry) {
    console.log(`${r.id}  ${stateOf(r).padEnd(8)}  até ${r.expira.slice(0, 10)}  ${r.nome || "—"}${r.email ? ` <${r.email}>` : ""}  [${r.permissoes.join(",")}]`);
  }
}

function inspect(flags: Map<string, string | true>): void {
  const { entry } = findEntry(flag(flags, "id") ?? "");
  console.log(JSON.stringify(entry, null, 2));
  const code = licenseCode(entry.id);
  if (code) {
    const claims = decodeJwt(unwrapCode(code, LICENSE_PREFIX));
    console.log("\nConteúdo da licença (decodificado, sem conferir assinatura):");
    console.log(JSON.stringify({ ...claims, cnf: { jkt: (claims.cnf as { jkt?: string } | undefined)?.jkt } }, null, 2));
  }
}

async function revoke(flags: Map<string, string | true>): Promise<void> {
  const { entry } = findEntry(flag(flags, "id") ?? "");
  if (entry.situacao === "revogada") return void console.log(`Já revogada em ${entry.revogada_em}.`);
  console.log(`Revogar ${entry.id} — ${entry.nome || "sem anotação"}${entry.email ? ` <${entry.email}>` : ""}?`);
  if (!flags.has("yes") && !["s", "sim"].includes((await ask("(s/N) ")).toLowerCase())) fail("Cancelado.");
  revokeLicense(entry.id, flag(flags, "reason"));
  console.log("✔ Revogada no registro local.");
  console.log("  Para valer no site: atualize ACCESS_REVOKED_IDS no Netlify (npm run access:export-revocations) e faça um novo deploy.");
  console.log("  E REMOVA o acesso da pessoa ao arquivo no Google Drive (o arquivo já baixado não pode ser recolhido).");
}

function help(): void {
  console.log(readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").filter((l) => l.startsWith("//")).slice(0, 14).join("\n"));
}

const { command, flags } = args();
try {
  switch (command) {
    case "init": await init(flags.has("rotate")); break;
    case "public-keys": publicKeys(flags); break;
    case "grant": await grant(flags); break;
    case "list": list(); break;
    case "inspect": inspect(flags); break;
    case "revoke": await revoke(flags); break;
    case "export-revocations": console.log(`ACCESS_REVOKED_IDS=${revokedIds().join(",")}`); break;
    default: help();
  }
} catch (e) {
  if (e instanceof AdminError) fail(e.message);
  throw e;
}
