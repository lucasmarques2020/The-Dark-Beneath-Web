// Biblioteca comum das Netlify Functions de acesso (fora de netlify/functions: não vira função).
// Regras (docs/SEGURANCA_ACESSO.md, docs/THREAT_MODEL.md):
// - só POST, só a origem do site (SITE_ORIGIN), corpo JSON pequeno;
// - nada de confiar no cliente: licença, assinatura, desafio, versão e plataforma conferidos aqui;
// - falha segura: configuração ausente ou inválida = 503, sem detalhes;
// - respostas com Cache-Control: no-store; erros genéricos; nada de licença, chave ou URL no log.

import { SignJWT, createLocalJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";
import releases from "../../src/content/releases.json" with { type: "json" };
import {
  ALG, AUDIENCE, CHALLENGE_AUDIENCE, CHALLENGE_SECONDS, CHALLENGE_TYP, CLOCK_SKEW_SECONDS, ISSUER, LICENSE_PREFIX,
  LICENSE_TYP, base64UrlToBytes, isAction, isPlatform, isReleaseId, parseIssuerJwks, permissionFor, popMessage,
  randomBase64Url, unwrapCode, validateLicenseClaims, type Action, type LicenseClaims, type Platform,
} from "../../shared/security/protocol.ts";

export const MAX_BODY_BYTES = 12 * 1024;

export class HttpError extends Error {
  readonly status: number;
  readonly publicMessage: string;
  constructor(status: number, publicMessage: string, detail?: string) {
    super(detail ?? publicMessage);
    this.status = status;
    this.publicMessage = publicMessage;
  }
}

const SECURITY_HEADERS: Record<string, string> = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store, max-age=0",
  "Pragma": "no-cache",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

export function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: SECURITY_HEADERS });
}

/** Envolve o manipulador: erros viram respostas genéricas (o detalhe só vai para o log, sem dados sensíveis). */
export function handle(name: string, fn: (req: Request) => Promise<Response>): (req: Request) => Promise<Response> {
  return async (req: Request) => {
    try {
      return await fn(req);
    } catch (error) {
      if (error instanceof HttpError) {
        if (error.status >= 500) console.error(`[${name}] ${error.status}: ${error.message}`);
        return json(error.status, { ok: false, erro: error.publicMessage });
      }
      console.error(`[${name}] erro interno: ${(error as Error)?.name ?? "Error"}`);
      return json(500, { ok: false, erro: "Erro interno." });
    }
  };
}

// --- Requisição ---------------------------------------------------------------------------------------------------

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  if (req.method !== "POST") throw new HttpError(405, "Método não permitido.");
  checkOrigin(req);
  const type = req.headers.get("content-type") ?? "";
  if (!type.toLowerCase().startsWith("application/json")) throw new HttpError(415, "Envie JSON.");
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) throw new HttpError(413, "Requisição grande demais.");
  const text = await req.text();
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) throw new HttpError(413, "Requisição grande demais.");
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw new HttpError(400, "JSON inválido.");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "Corpo inválido.");
  rateLimit(req);
  return body as Record<string, unknown>;
}

function checkOrigin(req: Request): void {
  const expected = process.env.SITE_ORIGIN?.trim();
  if (!expected) throw new HttpError(503, "Acesso indisponível no momento.", "SITE_ORIGIN ausente");
  const origin = req.headers.get("origin");
  // Navegadores mandam Origin em todo POST de fetch; sem ele (ou de outro site), recusa.
  if (origin !== expected) throw new HttpError(403, "Origem não permitida.");
  if (req.headers.get("sec-fetch-site") === "cross-site") throw new HttpError(403, "Origem não permitida.");
}

// Limite de requisições POR INSTÂNCIA (melhor esforço: instâncias de função não compartilham memória). O limite real
// fica na regra de rate limit da Netlify declarada em cada função (config.rateLimit) — ver docs/PUBLICACAO_NETLIFY.md.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 30;
const hits = new Map<string, { start: number; count: number }>();

function rateLimit(req: Request): void {
  const ip = req.headers.get("x-nf-client-connection-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "desconhecido";
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now - entry.start > WINDOW_MS) {
    hits.set(ip, { start: now, count: 1 });
    if (hits.size > 5000) hits.clear();
    return;
  }
  entry.count += 1;
  if (entry.count > MAX_PER_WINDOW) throw new HttpError(429, "Muitas tentativas. Aguarde um minuto.");
}

// --- Configuração (falha segura) -----------------------------------------------------------------------------------

let jwksCache: { raw: string; getKey: JWTVerifyGetKey } | null = null;

function issuerKeys(): JWTVerifyGetKey {
  const raw = process.env.ACCESS_ISSUER_PUBLIC_KEY?.trim();
  if (!raw) throw new HttpError(503, "Acesso indisponível no momento.", "ACCESS_ISSUER_PUBLIC_KEY ausente");
  if (jwksCache?.raw === raw) return jwksCache.getKey;
  let jwks;
  try {
    jwks = parseIssuerJwks(raw);
  } catch {
    throw new HttpError(503, "Acesso indisponível no momento.", "ACCESS_ISSUER_PUBLIC_KEY inválida");
  }
  if (jwks.keys.length === 0) throw new HttpError(503, "Acesso indisponível no momento.", "JWKS vazio");
  const getKey = createLocalJWKSet(jwks);
  jwksCache = { raw, getKey };
  return getKey;
}

/** Lista de revogação: obrigatória (pode ser vazia, mas a variável precisa existir — sem ela, falha segura). */
function revokedIds(): Set<string> {
  const raw = process.env.ACCESS_REVOKED_IDS;
  if (raw === undefined) throw new HttpError(503, "Acesso indisponível no momento.", "ACCESS_REVOKED_IDS ausente");
  return new Set(raw.split(/[,\s]+/).map((x) => x.trim()).filter(Boolean));
}

function challengeSecret(): Uint8Array {
  const raw = process.env.DOWNLOAD_CHALLENGE_SECRET?.trim() ?? "";
  const bytes = new TextEncoder().encode(raw);
  if (bytes.length < 32 || raw.startsWith("troque-")) {
    throw new HttpError(503, "Acesso indisponível no momento.", "DOWNLOAD_CHALLENGE_SECRET ausente ou fraco");
  }
  return bytes;
}

// --- Licença --------------------------------------------------------------------------------------------------------

export interface VerifiedLicense {
  claims: LicenseClaims;
  kid: string;
}

export async function verifyLicense(code: unknown): Promise<VerifiedLicense> {
  if (typeof code !== "string") throw new HttpError(400, "Licença ausente.");
  let jws: string;
  try {
    jws = unwrapCode(code, LICENSE_PREFIX);
  } catch {
    throw new HttpError(400, "Formato de licença inválido.");
  }
  const keys = issuerKeys();
  const revoked = revokedIds();
  let result;
  try {
    result = await jwtVerify(jws, keys, {
      algorithms: [ALG], issuer: ISSUER, audience: AUDIENCE, typ: LICENSE_TYP, clockTolerance: CLOCK_SKEW_SECONDS,
      requiredClaims: ["jti", "sub", "iat", "nbf", "exp"],
    });
  } catch {
    throw new HttpError(401, "Licença inválida ou expirada.");
  }
  let claims: LicenseClaims;
  try {
    claims = await validateLicenseClaims(result.payload);
  } catch {
    throw new HttpError(401, "Licença inválida.");
  }
  if (revoked.has(claims.jti)) throw new HttpError(403, "Licença revogada.");
  return { claims, kid: String(result.protectedHeader.kid ?? "") };
}

// --- Versões (só as conhecidas e publicadas) ------------------------------------------------------------------------

interface PackageInfo {
  plataforma: string;
  publicado?: boolean;
}

/** Nome da variável de ambiente com o link do Drive: DOWNLOAD_<ID>_<PLATAFORMA>_URL (ex.: DOWNLOAD_32M1_LINUX_X64_URL). */
export function downloadEnvName(release: string, platform: Platform): string {
  return `DOWNLOAD_${release.toUpperCase().replace(/-/g, "_")}_${platform.toUpperCase().replace(/-/g, "_")}_URL`;
}

export function requirePublishedPackage(release: unknown, platform: unknown): { release: string; platform: Platform } {
  if (!isReleaseId(release) || !isPlatform(platform)) throw new HttpError(400, "Versão ou plataforma desconhecida.");
  const entry = (releases.versoes as { id: string; pacotes: PackageInfo[] }[]).find((v) => v.id === release);
  const pkg = entry?.pacotes.find((p) => p.plataforma === platform);
  if (!pkg || pkg.publicado !== true) throw new HttpError(404, "Esta versão ainda não está disponível.");
  return { release, platform };
}

const DRIVE_HOSTS = new Set(["drive.google.com", "docs.google.com", "drive.usercontent.google.com"]);

/** O link vem SÓ do ambiente do servidor; precisa ser HTTPS do Google Drive (evita configurar um destino qualquer). */
export function privateDownloadUrl(release: string, platform: Platform): string {
  const raw = process.env[downloadEnvName(release, platform)]?.trim();
  if (!raw) throw new HttpError(404, "Esta versão ainda não está disponível.");
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new HttpError(503, "Download indisponível no momento.", "URL de download inválida");
  }
  if (url.protocol !== "https:" || !DRIVE_HOSTS.has(url.hostname)) {
    throw new HttpError(503, "Download indisponível no momento.", "URL de download fora do Google Drive");
  }
  return url.toString();
}

// --- Desafio e prova de posse ---------------------------------------------------------------------------------------

export async function issueChallenge(license: LicenseClaims, release: string, platform: Platform, action: Action): Promise<{ challenge: string; expiresAt: number }> {
  const now = Math.floor(Date.now() / 1000);
  const challenge = await new SignJWT({ lic: license.jti, jkt: license.cnf.jkt, rel: release, plat: platform, act: action })
    .setProtectedHeader({ alg: "HS256", typ: CHALLENGE_TYP })
    .setIssuer(ISSUER)
    .setAudience(CHALLENGE_AUDIENCE)
    .setJti(randomBase64Url(18))
    .setIssuedAt(now)
    .setExpirationTime(now + CHALLENGE_SECONDS)
    .sign(challengeSecret());
  return { challenge, expiresAt: now + CHALLENGE_SECONDS };
}

/** Confere o desafio (HMAC, prazo e vínculo) e a assinatura do navegador sobre ele (ECDSA P-256 / SHA-256). */
export async function verifyProof(license: LicenseClaims, challenge: unknown, signature: unknown, release: string, platform: Platform, action: Action): Promise<void> {
  if (typeof challenge !== "string" || challenge.length > 2048) throw new HttpError(400, "Desafio ausente.");
  if (typeof signature !== "string" || !/^[A-Za-z0-9_-]{86}$/.test(signature)) throw new HttpError(400, "Assinatura inválida.");
  let payload;
  try {
    ({ payload } = await jwtVerify(challenge, challengeSecret(), {
      algorithms: ["HS256"], issuer: ISSUER, audience: CHALLENGE_AUDIENCE, typ: CHALLENGE_TYP, clockTolerance: 5,
      requiredClaims: ["exp", "iat", "jti"],
    }));
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(401, "Desafio inválido ou expirado. Tente de novo.");
  }
  if (payload.lic !== license.jti || payload.jkt !== license.cnf.jkt || payload.rel !== release || payload.plat !== platform || payload.act !== action) {
    throw new HttpError(401, "Desafio não corresponde a este pedido.");
  }
  let key: CryptoKey;
  try {
    key = await crypto.subtle.importKey("jwk", { ...license.cnf.jwk, ext: true }, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  } catch {
    throw new HttpError(401, "Licença inválida.");
  }
  const ok = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, base64UrlToBytes(signature), popMessage(challenge));
  if (!ok) throw new HttpError(401, "Prova de posse inválida: este navegador não tem a chave desta licença.");
}

export function parseAction(value: unknown): Action {
  if (!isAction(value)) throw new HttpError(400, "Ação desconhecida.");
  return value;
}

export function requirePermission(license: LicenseClaims, platform: Platform): void {
  if (!license.perms.includes(permissionFor(platform))) throw new HttpError(403, "Esta licença não inclui esta plataforma.");
}
