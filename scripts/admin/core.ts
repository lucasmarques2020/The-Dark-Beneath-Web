// Núcleo da administração das licenças — usado pela linha de comando (access.ts) e pela ferramenta gráfica
// (app/servidor.ts, empacotada como AppImage). Roda SÓ no computador do administrador.
//
// Pasta: TDB_ACCESS_HOME ou ~/.config/the-dark-beneath-access (700; arquivos 600), FORA de qualquer repositório:
//   issuer-<kid>.key.pem   chave privada PKCS#8 CIFRADA com senha (AES-256-CBC, via Node crypto)
//   issuer-<kid>.pub.json  chave pública (JWK)
//   active-kid             kid em uso para emitir
//   registro.json          licenças emitidas + anotações do administrador (nome, e-mail do Drive) — nunca publicar
//   licencas/<jti>.tdblicense
// Os códigos (TDB-REQ/TDB-LIC) não levam dados pessoais (protocolo v2); nome e e-mail ficam só no registro local.

import { createPrivateKey, createPublicKey, generateKeyPairSync, randomUUID } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { EmbeddedJWK, SignJWT, compactVerify, decodeProtectedHeader, importJWK, type JWK } from "jose";
import {
  ALG, AUDIENCE, ISSUER, LICENSE_PREFIX, LICENSE_TYP, PERMISSIONS, PROTOCOL_VERSION, REQUEST_PREFIX, REQUEST_TYP,
  normalizeName, sanitizePublicJwk, thumbprint, unwrapCode, validateEmail, validateRequestClaims, wrapCode,
  type PublicEcJwk,
} from "../../shared/security/protocol.ts";

export const CODE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const HOME = resolve(process.env.TDB_ACCESS_HOME ?? join(homedir(), ".config", "the-dark-beneath-access"));
const REGISTRY = join(HOME, "registro.json");
export const MIN_PASSPHRASE = 12;
export const MAX_DAYS = 730;

/** Erro com mensagem para mostrar ao administrador (sem pilha, sem dados sensíveis). */
export class AdminError extends Error {}

export interface RegistryEntry {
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

export const iso = (seconds: number) => new Date(seconds * 1000).toISOString().replace(".000Z", "Z");

export function ensureHome(): void {
  const inside = (HOME + sep).startsWith(CODE_ROOT + sep) || HOME === CODE_ROOT;
  if (inside) throw new AdminError(`A pasta administrativa (${HOME}) não pode ficar dentro do projeto. Use TDB_ACCESS_HOME fora dele.`);
  mkdirSync(join(HOME, "licencas"), { recursive: true, mode: 0o700 });
  chmodSync(HOME, 0o700);
  chmodSync(join(HOME, "licencas"), 0o700);
}

function writePrivate(path: string, content: string): void {
  writeFileSync(path, content, { mode: 0o600 });
  chmodSync(path, 0o600);
}

export function loadRegistry(): RegistryEntry[] {
  if (!existsSync(REGISTRY)) return [];
  const data = JSON.parse(readFileSync(REGISTRY, "utf8")) as { licencas?: RegistryEntry[] };
  return data.licencas ?? [];
}

function saveRegistry(entries: RegistryEntry[]): void {
  writePrivate(REGISTRY, JSON.stringify({ versao: 1, licencas: entries }, null, 2) + "\n");
}

export function activeKid(): string | null {
  const path = join(HOME, "active-kid");
  return existsSync(path) ? readFileSync(path, "utf8").trim() : null;
}

export function publicJwks(): { keys: (JWK & { kid: string })[] } {
  if (!existsSync(HOME)) return { keys: [] };
  const keys = readdirSync(HOME)
    .filter((f) => /^issuer-[A-Za-z0-9_-]+\.pub\.json$/.test(f))
    .map((f) => JSON.parse(readFileSync(join(HOME, f), "utf8")) as JWK & { kid: string });
  return { keys };
}

/** Avisos sobre a pasta (permissões abertas). */
export function homeWarnings(): string[] {
  const kid = activeKid();
  if (!kid) return [];
  const path = join(HOME, `issuer-${kid}.key.pem`);
  if (!existsSync(path)) return [`A chave privada do kid ${kid} não foi encontrada.`];
  const mode = statSync(path).mode & 0o777;
  return mode & 0o077 ? [`Permissões abertas em ${path} (${mode.toString(8)}). Corrija com: chmod 600 "${path}"`] : [];
}

async function signingKey(kid: string, passphrase: string): Promise<CryptoKey> {
  const path = join(HOME, `issuer-${kid}.key.pem`);
  if (!existsSync(path)) throw new AdminError(`Chave privada do kid ${kid} não encontrada.`);
  let keyObject;
  try {
    keyObject = createPrivateKey({ key: readFileSync(path, "utf8"), format: "pem", passphrase });
  } catch {
    throw new AdminError("Senha incorreta ou chave corrompida.");
  }
  // Só em memória, para a assinatura; nunca é gravada nem devolvida.
  const jwk = keyObject.export({ format: "jwk" }) as JWK;
  return (await importJWK({ ...jwk, alg: ALG }, ALG)) as CryptoKey;
}

// --- Chave administrativa ---------------------------------------------------------------------------------------

export async function createIssuerKey(passphrase: string, rotate: boolean): Promise<string> {
  ensureHome();
  const current = activeKid();
  if (current && !rotate) throw new AdminError(`Já existe uma chave administrativa (kid ${current}). Nada foi sobrescrito.`);
  if (passphrase.length < MIN_PASSPHRASE) throw new AdminError(`A senha precisa de pelo menos ${MIN_PASSPHRASE} caracteres.`);
  const { privateKey, publicKey } = generateKeyPairSync("ec", {
    namedCurve: "P-256",
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem", cipher: "aes-256-cbc", passphrase },
  });
  const pub = sanitizePublicJwk(createPublicKey(publicKey).export({ format: "jwk" }));
  const kid = await thumbprint(pub);
  const keyPath = join(HOME, `issuer-${kid}.key.pem`);
  if (existsSync(keyPath)) throw new AdminError("Colisão de kid (não deveria acontecer). Nada foi sobrescrito.");
  writePrivate(keyPath, privateKey);
  writePrivate(join(HOME, `issuer-${kid}.pub.json`), JSON.stringify({ ...pub, kid, alg: ALG, use: "sig" }, null, 2) + "\n");
  writePrivate(join(HOME, "active-kid"), kid + "\n");
  return kid;
}

// --- Solicitação ------------------------------------------------------------------------------------------------

export interface CheckedRequest {
  rid: string;
  jkt: string;
  publicJwk: PublicEcJwk;
  createdAt: string;
  ageDays: number;
  previous: { id: string; situacao: string; nome: string }[];
}

/** Confere o código TDB-REQ-…: formato, assinatura pela chave embutida (prova de posse) e thumbprint. */
export async function checkRequest(code: string): Promise<CheckedRequest> {
  let jws: string;
  try {
    jws = unwrapCode(code, REQUEST_PREFIX);
  } catch (e) {
    throw new AdminError(`Código de solicitação inválido: ${(e as Error).message}.`);
  }
  let publicJwk: PublicEcJwk;
  let payload: Uint8Array;
  try {
    const header = decodeProtectedHeader(jws);
    if (header.alg !== ALG || header.typ !== REQUEST_TYP) throw new Error("tipo");
    publicJwk = sanitizePublicJwk(header.jwk);
    ({ payload } = await compactVerify(jws, EmbeddedJWK, { algorithms: [ALG] }));
  } catch {
    throw new AdminError("A assinatura da solicitação não confere (código alterado, incompleto ou de outra versão).");
  }
  const now = Math.floor(Date.now() / 1000);
  let claims;
  try {
    claims = validateRequestClaims(JSON.parse(new TextDecoder().decode(payload)), now);
  } catch (e) {
    throw new AdminError(`Solicitação inválida: ${(e as Error).message}.`);
  }
  const jkt = await thumbprint(publicJwk);
  if (jkt !== claims.jkt) throw new AdminError("O thumbprint informado não corresponde à chave pública.");
  const previous = loadRegistry()
    .filter((r) => r.jkt === jkt || r.rid === claims.rid)
    .map((r) => ({ id: r.id, situacao: r.situacao, nome: r.nome }));
  return { rid: claims.rid, jkt, publicJwk, createdAt: iso(claims.iat), ageDays: Math.floor((now - claims.iat) / 86400), previous };
}

// --- Emissão ----------------------------------------------------------------------------------------------------

export function validityFromDays(days: number): { nbf: number; exp: number; days: number } {
  if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS) throw new AdminError(`A validade deve ficar entre 1 e ${MAX_DAYS} dias.`);
  const now = Math.floor(Date.now() / 1000);
  return { nbf: now, exp: now + days * 86400, days };
}

export function validityUntil(date: string): { nbf: number; exp: number; days: number } {
  const parsed = Date.parse(date.length === 10 ? `${date}T23:59:59Z` : date);
  if (!Number.isFinite(parsed)) throw new AdminError("Data de validade inválida (use AAAA-MM-DD).");
  const now = Math.floor(Date.now() / 1000);
  const exp = Math.floor(parsed / 1000);
  const days = Math.ceil((exp - now) / 86400);
  if (days < 1 || days > MAX_DAYS) throw new AdminError(`A validade deve ficar entre 1 e ${MAX_DAYS} dias.`);
  return { nbf: now, exp, days };
}

export function checkPerms(raw: string[]): string[] {
  const perms = [...new Set(raw.map((p) => p.trim()).filter(Boolean))];
  if (perms.length === 0) throw new AdminError("Escolha ao menos uma plataforma.");
  for (const p of perms) if (!PERMISSIONS.includes(p)) throw new AdminError(`Permissão desconhecida: ${p}.`);
  return perms;
}

export interface GrantInput {
  request: string;
  passphrase: string;
  validity: { nbf: number; exp: number; days: number };
  perms: string[];
  /** Anotações do administrador: ficam só no registro local, nunca no código. */
  nome?: string;
  email?: string;
  out?: string;
}

export async function grantLicense(input: GrantInput): Promise<{ id: string; license: string; file: string; expira: string }> {
  ensureHome();
  const checked = await checkRequest(input.request);
  const perms = checkPerms(input.perms);
  const nome = normalizeName(input.nome ?? "").slice(0, 60);
  let email = "";
  if (input.email?.trim()) {
    try {
      email = validateEmail(input.email);
    } catch {
      throw new AdminError("E-mail inválido.");
    }
  }
  const kid = activeKid();
  if (!kid) throw new AdminError("Nenhuma chave administrativa. Crie a chave primeiro.");
  const key = await signingKey(kid, input.passphrase);
  const now = Math.floor(Date.now() / 1000);
  const jti = randomUUID();
  // Só o necessário para conferir: permissões, validade e a chave pública do navegador. Nada pessoal.
  const token = await new SignJWT({ ver: PROTOCOL_VERSION, perms, cnf: { jkt: checked.jkt, jwk: checked.publicJwk } })
    .setProtectedHeader({ alg: ALG, typ: LICENSE_TYP, kid })
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setSubject(checked.rid)
    .setJti(jti)
    .setIssuedAt(now)
    .setNotBefore(input.validity.nbf)
    .setExpirationTime(input.validity.exp)
    .sign(key);
  const license = wrapCode(token, LICENSE_PREFIX);
  const file = input.out ?? join(HOME, "licencas", `${jti}.tdblicense`);
  writePrivate(file, license + "\n");
  const registry = loadRegistry();
  registry.push({
    id: jti, rid: checked.rid, nome, email, emitida: iso(now), inicio: iso(input.validity.nbf), expira: iso(input.validity.exp),
    jkt: checked.jkt, kid, permissoes: perms, situacao: "ativa",
  });
  saveRegistry(registry);
  return { id: jti, license, file, expira: iso(input.validity.exp) };
}

// --- Consulta e revogação ---------------------------------------------------------------------------------------

export function stateOf(r: RegistryEntry): "revogada" | "expirada" | "ativa" {
  return r.situacao === "revogada" ? "revogada" : Date.parse(r.expira) < Date.now() ? "expirada" : "ativa";
}

export function findEntry(id: string): { registry: RegistryEntry[]; entry: RegistryEntry } {
  if (!id) throw new AdminError("Informe o identificador da licença.");
  const registry = loadRegistry();
  const entry = registry.find((r) => r.id === id || r.id.startsWith(id));
  if (!entry) throw new AdminError(`Licença ${id} não encontrada no registro.`);
  return { registry, entry };
}

export function licenseCode(id: string): string | null {
  const file = join(HOME, "licencas", `${id}.tdblicense`);
  return existsSync(file) ? readFileSync(file, "utf8").trim() : null;
}

export function revokeLicense(id: string, reason?: string): RegistryEntry {
  const { registry, entry } = findEntry(id);
  if (entry.situacao === "revogada") return entry;
  entry.situacao = "revogada";
  entry.revogada_em = iso(Math.floor(Date.now() / 1000));
  if (reason?.trim()) entry.motivo = reason.trim().slice(0, 200);
  saveRegistry(registry);
  return entry;
}

/** Lista para ACCESS_REVOKED_IDS (só as revogadas que ainda não expiraram). */
export function revokedIds(): string[] {
  const now = Date.now();
  return loadRegistry().filter((r) => r.situacao === "revogada" && Date.parse(r.expira) > now).map((r) => r.id);
}
