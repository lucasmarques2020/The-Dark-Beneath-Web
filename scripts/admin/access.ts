// Administração das licenças de acesso antecipado — SÓ no computador do administrador (docs/ADMINISTRACAO_LICENCAS.md).
//
//   npm run access:init                              cria a chave administrativa (não sobrescreve uma existente)
//   npm run access:rotate                            cria uma chave NOVA (novo kid) e mantém as antigas para validar
//   npm run access:public-keys                       mostra o JWKS público (para o Netlify e para o site)
//   npm run access:grant -- --request "TDB-REQ-…" --expires-in 90d [--perms download:linux-x64] [--out arquivo]
//   npm run access:list
//   npm run access:inspect -- --id <jti>
//   npm run access:revoke -- --id <jti> [--reason "texto"]
//   npm run access:export-revocations                linha ACCESS_REVOKED_IDS=… para o Netlify
//
// Onde fica tudo: TDB_ACCESS_HOME ou ~/.config/the-dark-beneath-access (pasta 700, arquivos 600), FORA do repositório:
//   issuer-<kid>.key.pem   chave privada PKCS#8 CRIPTOGRAFADA com senha (AES-256-CBC + PBKDF2, via Node crypto)
//   issuer-<kid>.pub.json  chave pública (JWK)
//   active-kid             kid em uso para emitir
//   registro.json          licenças emitidas (nome, e-mail, validade, situação) — dados pessoais, nunca publicar
//   licencas/<jti>.tdblicense
// A senha é pedida no terminal (sem eco). TDB_ADMIN_PASSPHRASE existe para automação, mas deixa a senha no ambiente.

import { createPrivateKey, createPublicKey, generateKeyPairSync, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, chmodSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { EmbeddedJWK, SignJWT, compactVerify, decodeJwt, decodeProtectedHeader, importJWK, type JWK } from "jose";
import {
  ALG, AUDIENCE, ISSUER, LICENSE_PREFIX, LICENSE_TYP, PERMISSIONS, PROTOCOL_VERSION, REQUEST_PREFIX, REQUEST_TYP,
  sanitizePublicJwk, thumbprint, unwrapCode, validateRequestClaims, wrapCode,
} from "../../shared/security/protocol.ts";

const PROJECT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const HOME = resolve(process.env.TDB_ACCESS_HOME ?? join(homedir(), ".config", "the-dark-beneath-access"));
const REGISTRY = join(HOME, "registro.json");
const MIN_PASSPHRASE = 12;
const MAX_DAYS = 730;

interface RegistryEntry {
  id: string;
  rid: string;
  nome: string;
  email: string;
  emitida: string;
  inicio: string;
  expira: string;
  jkt: string;
  kid: string;
  permissoes: string[];
  situacao: "ativa" | "revogada";
  revogada_em?: string;
  motivo?: string;
}

// --- Utilidades ---------------------------------------------------------------------------------------------------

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

function ensureHome(): void {
  const inside = (HOME + sep).startsWith(PROJECT_ROOT + sep) || HOME === PROJECT_ROOT;
  if (inside) fail(`A pasta administrativa (${HOME}) não pode ficar dentro do projeto web. Use TDB_ACCESS_HOME fora dele.`);
  mkdirSync(join(HOME, "licencas"), { recursive: true, mode: 0o700 });
  chmodSync(HOME, 0o700);
  chmodSync(join(HOME, "licencas"), 0o700);
}

function writePrivate(path: string, content: string): void {
  writeFileSync(path, content, { mode: 0o600 });
  chmodSync(path, 0o600);
}

function loadRegistry(): RegistryEntry[] {
  if (!existsSync(REGISTRY)) return [];
  const data = JSON.parse(readFileSync(REGISTRY, "utf8")) as { licencas?: RegistryEntry[] };
  return data.licencas ?? [];
}

function saveRegistry(entries: RegistryEntry[]): void {
  writePrivate(REGISTRY, JSON.stringify({ versao: 1, licencas: entries }, null, 2) + "\n");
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

function activeKid(): string {
  const path = join(HOME, "active-kid");
  if (!existsSync(path)) fail("Nenhuma chave administrativa. Rode: npm run access:init");
  return readFileSync(path, "utf8").trim();
}

function publicJwks(): { keys: (JWK & { kid: string })[] } {
  if (!existsSync(HOME)) return { keys: [] };
  const keys = readdirSync(HOME)
    .filter((f) => /^issuer-[A-Za-z0-9_-]+\.pub\.json$/.test(f))
    .map((f) => JSON.parse(readFileSync(join(HOME, f), "utf8")) as JWK & { kid: string });
  return { keys };
}

async function issuerSigningKey(kid: string): Promise<CryptoKey> {
  const path = join(HOME, `issuer-${kid}.key.pem`);
  if (!existsSync(path)) fail(`Chave privada do kid ${kid} não encontrada.`);
  const mode = statSync(path).mode & 0o777;
  if (mode & 0o077) console.warn(`⚠ Permissões abertas em ${path} (${mode.toString(8)}). Corrija com: chmod 600 "${path}"`);
  const passphrase = await askHidden("Senha da chave administrativa: ");
  let keyObject;
  try {
    keyObject = createPrivateKey({ key: readFileSync(path, "utf8"), format: "pem", passphrase });
  } catch {
    fail("Senha incorreta ou chave corrompida.");
  }
  // Só em memória, para a assinatura; nunca é gravada nem impressa.
  const jwk = keyObject.export({ format: "jwk" }) as JWK;
  return (await importJWK({ ...jwk, alg: ALG }, ALG)) as CryptoKey;
}

function parseValidity(flags: Map<string, string | true>): { nbf: number; exp: number; days: number } {
  const now = Math.floor(Date.now() / 1000);
  const at = flag(flags, "expires-at");
  if (at) {
    const date = Date.parse(at.length === 10 ? `${at}T23:59:59Z` : at);
    if (!Number.isFinite(date)) fail("--expires-at inválido (use AAAA-MM-DD).");
    const exp = Math.floor(date / 1000);
    const days = Math.ceil((exp - now) / 86400);
    if (days < 1 || days > MAX_DAYS) fail(`A validade deve ficar entre 1 e ${MAX_DAYS} dias.`);
    return { nbf: now, exp, days };
  }
  const raw = flag(flags, "expires-in") ?? "90d";
  const match = /^(\d{1,3})d$/.exec(raw);
  if (!match) fail("--expires-in deve ser 7d, 30d, 90d, 365d ou <N>d.");
  const days = Number(match[1]);
  if (days < 1 || days > MAX_DAYS) fail(`A validade deve ficar entre 1 e ${MAX_DAYS} dias.`);
  return { nbf: now, exp: now + days * 86400, days };
}

function parsePerms(flags: Map<string, string | true>): string[] {
  const raw = flag(flags, "perms") ?? "download:linux-x64";
  const perms = [...new Set(raw.split(",").map((p) => p.trim()).filter(Boolean))];
  for (const p of perms) if (!PERMISSIONS.includes(p)) fail(`Permissão desconhecida: ${p} (conhecidas: ${PERMISSIONS.join(", ")})`);
  if (perms.length === 0) fail("Informe ao menos uma permissão.");
  return perms;
}

const iso = (seconds: number) => new Date(seconds * 1000).toISOString().replace(".000Z", "Z");

// --- Comandos -------------------------------------------------------------------------------------------------------

async function init(rotate: boolean): Promise<void> {
  ensureHome();
  const activePath = join(HOME, "active-kid");
  if (existsSync(activePath) && !rotate) {
    fail(`Já existe uma chave administrativa (kid ${readFileSync(activePath, "utf8").trim()}). Nada foi sobrescrito.\n` +
      "  Para criar outra (rotação), use: npm run access:rotate");
  }
  console.log(`Pasta administrativa: ${HOME}`);
  const pass = await askHidden(`Nova senha da chave (mínimo ${MIN_PASSPHRASE} caracteres): `);
  if (pass.length < MIN_PASSPHRASE) fail("Senha curta demais.");
  if ((await askHidden("Repita a senha: ")) !== pass) fail("As senhas não conferem.");
  const { privateKey, publicKey } = generateKeyPairSync("ec", {
    namedCurve: "P-256",
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem", cipher: "aes-256-cbc", passphrase: pass },
  });
  const pub = sanitizePublicJwk(createPublicKey(publicKey).export({ format: "jwk" }));
  const kid = await thumbprint(pub);
  const keyPath = join(HOME, `issuer-${kid}.key.pem`);
  if (existsSync(keyPath)) fail("Colisão de kid (não deveria acontecer). Nada foi sobrescrito.");
  writePrivate(keyPath, privateKey);
  writePrivate(join(HOME, `issuer-${kid}.pub.json`), JSON.stringify({ ...pub, kid, alg: ALG, use: "sig" }, null, 2) + "\n");
  writePrivate(activePath, kid + "\n");
  console.log(`\n✔ Chave administrativa criada (kid ${kid}).`);
  console.log("  Faça já o BACKUP da pasta inteira num local seguro (docs/ADMINISTRACAO_LICENCAS.md § Backup).");
  console.log("  Depois, publique só a parte pública: npm run access:public-keys");
}

function publicKeys(flags: Map<string, string | true>): void {
  const jwks = publicJwks();
  if (jwks.keys.length === 0) fail("Nenhuma chave pública. Rode: npm run access:init");
  const text = JSON.stringify(jwks);
  console.log("\nACCESS_ISSUER_PUBLIC_KEY (Netlify, escopo Functions):\n");
  console.log(text);
  if (flags.has("write-site")) {
    const target = join(PROJECT_ROOT, "src", "security", "issuer-public-keys.json");
    writeFileSync(target, JSON.stringify(jwks, null, 2) + "\n");
    console.log(`\n✔ Gravado também em ${target} (só chaves públicas; pode ir para o Git).`);
  } else {
    console.log("\nPara o site validar no navegador, rode de novo com --write-site (grava src/security/issuer-public-keys.json).");
  }
}

async function grant(flags: Map<string, string | true>): Promise<void> {
  ensureHome();
  const fileArg = flag(flags, "request-file");
  const code = flag(flags, "request") ?? (fileArg ? readFileSync(fileArg, "utf8") : await ask("Cole o código TDB-REQ-…: "));
  let jws: string;
  try {
    jws = unwrapCode(code, REQUEST_PREFIX);
  } catch (e) {
    fail(`Solicitação inválida: ${(e as Error).message}`);
  }
  const header = decodeProtectedHeader(jws);
  if (header.alg !== ALG || header.typ !== REQUEST_TYP) fail("Solicitação com algoritmo ou tipo inesperado.");
  let publicJwk;
  try {
    publicJwk = sanitizePublicJwk(header.jwk);
  } catch (e) {
    fail(`Chave pública da solicitação inválida: ${(e as Error).message}`);
  }
  // A solicitação vem assinada pela própria chave do navegador: prova que quem pediu tem a chave privada.
  let payloadBytes: Uint8Array;
  try {
    ({ payload: payloadBytes } = await compactVerify(jws, EmbeddedJWK, { algorithms: [ALG] }));
  } catch {
    fail("A assinatura da solicitação não confere.");
  }
  const now = Math.floor(Date.now() / 1000);
  let claims;
  try {
    claims = validateRequestClaims(JSON.parse(new TextDecoder().decode(payloadBytes)), now);
  } catch (e) {
    fail(`Solicitação inválida: ${(e as Error).message}`);
  }
  const jkt = await thumbprint(publicJwk);
  if (jkt !== claims.jkt) fail("O thumbprint informado não corresponde à chave pública.");
  const registry = loadRegistry();
  const ageDays = Math.floor((now - claims.iat) / 86400);
  console.log("\nSolicitação de acesso antecipado");
  console.log(`  Nome/apelido : ${claims.name}`);
  console.log(`  E-mail (Drive): ${claims.email}`);
  console.log(`  Identificador: ${claims.rid}`);
  console.log(`  Criada em    : ${iso(claims.iat)}${ageDays > 30 ? `  ⚠ há ${ageDays} dias` : ""}`);
  console.log(`  Thumbprint   : ${jkt}`);
  const same = registry.filter((r) => r.jkt === jkt || r.rid === claims.rid);
  if (same.length > 0) console.log(`  ⚠ Já há ${same.length} licença(s) para esta chave/solicitação: ${same.map((r) => `${r.id} (${r.situacao})`).join(", ")}`);
  const validity = parseValidity(flags);
  const perms = parsePerms(flags);
  console.log(`  Permissões   : ${perms.join(", ")}`);
  console.log(`  Validade     : ${validity.days} dia(s), até ${iso(validity.exp)}`);
  console.log("\nLembre: a licença NÃO dá acesso ao Google Drive. Compartilhe o arquivo com este e-mail no Drive (modo Restrito).");
  if (!flags.has("yes")) {
    const answer = (await ask("\nEmitir esta licença? (s/N) ")).toLowerCase();
    if (answer !== "s" && answer !== "sim") fail("Cancelado. Nada foi emitido.");
  }
  const kid = activeKid();
  const key = await issuerSigningKey(kid);
  const jti = randomUUID();
  const token = await new SignJWT({ ver: PROTOCOL_VERSION, name: claims.name, email: claims.email, perms, cnf: { jkt, jwk: publicJwk } })
    .setProtectedHeader({ alg: ALG, typ: LICENSE_TYP, kid })
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setSubject(claims.rid)
    .setJti(jti)
    .setIssuedAt(now)
    .setNotBefore(validity.nbf)
    .setExpirationTime(validity.exp)
    .sign(key);
  const license = wrapCode(token, LICENSE_PREFIX);
  const out = flag(flags, "out") ?? join(HOME, "licencas", `${jti}.tdblicense`);
  writePrivate(out, license + "\n");
  registry.push({
    id: jti, rid: claims.rid, nome: claims.name, email: claims.email, emitida: iso(now), inicio: iso(validity.nbf),
    expira: iso(validity.exp), jkt, kid, permissoes: perms, situacao: "ativa",
  });
  saveRegistry(registry);
  console.log(`\n✔ Licença emitida: ${jti}`);
  console.log(`  Arquivo: ${out}`);
  console.log("\nCódigo para enviar à pessoa (TDB-LIC-…):\n");
  console.log(license);
}

function list(): void {
  const registry = loadRegistry();
  if (registry.length === 0) return void console.log("Nenhuma licença emitida.");
  const now = Date.now();
  for (const r of registry) {
    const state = r.situacao === "revogada" ? "REVOGADA" : Date.parse(r.expira) < now ? "expirada" : "ativa";
    console.log(`${r.id}  ${state.padEnd(8)}  até ${r.expira.slice(0, 10)}  ${r.nome} <${r.email}>  [${r.permissoes.join(",")}]`);
  }
}

function findEntry(flags: Map<string, string | true>): { registry: RegistryEntry[]; entry: RegistryEntry } {
  const id = flag(flags, "id");
  if (!id) fail("Informe --id <jti>.");
  const registry = loadRegistry();
  const entry = registry.find((r) => r.id === id || r.id.startsWith(id));
  if (!entry) fail(`Licença ${id} não encontrada no registro.`);
  return { registry, entry };
}

function inspect(flags: Map<string, string | true>): void {
  const { entry } = findEntry(flags);
  console.log(JSON.stringify(entry, null, 2));
  const file = join(HOME, "licencas", `${entry.id}.tdblicense`);
  if (existsSync(file)) {
    const claims = decodeJwt(unwrapCode(readFileSync(file, "utf8"), LICENSE_PREFIX));
    console.log("\nConteúdo da licença (decodificado, sem conferir assinatura):");
    console.log(JSON.stringify({ ...claims, cnf: { jkt: (claims.cnf as { jkt?: string } | undefined)?.jkt } }, null, 2));
  }
}

async function revoke(flags: Map<string, string | true>): Promise<void> {
  const { registry, entry } = findEntry(flags);
  if (entry.situacao === "revogada") return void console.log(`Já revogada em ${entry.revogada_em}.`);
  console.log(`Revogar ${entry.id} — ${entry.nome} <${entry.email}>?`);
  if (!flags.has("yes") && !["s", "sim"].includes((await ask("(s/N) ")).toLowerCase())) fail("Cancelado.");
  entry.situacao = "revogada";
  entry.revogada_em = iso(Math.floor(Date.now() / 1000));
  const reason = flag(flags, "reason");
  if (reason) entry.motivo = reason;
  saveRegistry(registry);
  console.log(`✔ Revogada no registro local.`);
  console.log("  Para valer no site: atualize ACCESS_REVOKED_IDS no Netlify (npm run access:export-revocations) e faça um novo deploy.");
  console.log(`  E REMOVA o acesso de ${entry.email} ao arquivo no Google Drive (o arquivo já baixado não pode ser recolhido).`);
}

function exportRevocations(): void {
  const now = Date.now();
  // Só as que ainda não expiraram: as expiradas já são recusadas pela validade.
  const ids = loadRegistry().filter((r) => r.situacao === "revogada" && Date.parse(r.expira) > now).map((r) => r.id);
  console.log(`ACCESS_REVOKED_IDS=${ids.join(",")}`);
}

function help(): void {
  console.log(readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").filter((l) => l.startsWith("//")).slice(0, 20).join("\n"));
}

const { command, flags } = args();
switch (command) {
  case "init": await init(flags.has("rotate")); break;
  case "public-keys": publicKeys(flags); break;
  case "grant": await grant(flags); break;
  case "list": list(); break;
  case "inspect": inspect(flags); break;
  case "revoke": await revoke(flags); break;
  case "export-revocations": exportRevocations(); break;
  default: help();
}
