// Protocolo de acesso antecipado do The Dark Beneath — compartilhado pelo navegador (Vue), pelas Netlify Functions e
// pelos scripts administrativos (Node). Só sintaxe "apagável" de TypeScript (o Node roda os scripts sem compilar).
//
// Peças (docs/SEGURANCA_ACESSO.md):
// - Solicitação (TDB-REQ-…): JWS compacto ES256 assinado pela CHAVE DO NAVEGADOR (P-256, não exportável), com a chave
//   pública no cabeçalho ("jwk"). Prova que quem pediu possui a chave; não prova identidade.
// - Licença (TDB-LIC-…): JWT ES256 assinado pela CHAVE ADMINISTRATIVA (kid), com "cnf.jkt" (thumbprint RFC 7638 da
//   chave do navegador) e "cnf.jwk" (a pública), permissões e validade.
// - Desafio: JWT HS256 de curta duração emitido pela função, preso à licença (jti), à chave (jkt), à versão, à
//   plataforma e à ação. O navegador assina "TDB-POP-v1." + desafio com a chave privada (prova de posse).
// Nada aqui é algoritmo próprio: ECDSA P-256 / SHA-256 / HMAC-SHA-256 pela Web Crypto e pela biblioteca jose.

import { calculateJwkThumbprint, type JWK } from "jose";

/** v2 (WEB.1.2): solicitação e licença sem nome nem e-mail — os códigos não carregam dados pessoais. */
export const PROTOCOL_VERSION = 2;
export const REQUEST_PREFIX = "TDB-REQ-";
export const LICENSE_PREFIX = "TDB-LIC-";
export const ISSUER = "the-dark-beneath";
export const AUDIENCE = "tdb-early-access";
export const CHALLENGE_AUDIENCE = "tdb-download-challenge";
export const REQUEST_TYP = "tdb-request+jwt";
export const LICENSE_TYP = "tdb-license+jwt";
export const CHALLENGE_TYP = "tdb-challenge+jwt";
export const POP_CONTEXT = "TDB-POP-v1.";
export const ALG = "ES256";
export const CHALLENGE_SECONDS = 90;
/** Tolerância de relógio (s) entre navegador, servidor e computador do administrador. */
export const CLOCK_SKEW_SECONDS = 120;
/** Tamanho máximo aceito de um código (solicitação ou licença), em caracteres. */
export const MAX_CODE_LENGTH = 4096;

/** Ações conhecidas (o desafio só vale para a ação em que foi pedido). */
export const ACTIONS = ["download"] as const;
export type Action = (typeof ACTIONS)[number];

/** Plataformas conhecidas. A permissão de download de cada uma é "download:<plataforma>". */
export const PLATFORMS = ["linux-x64", "windows-x64", "macos"] as const;
export type Platform = (typeof PLATFORMS)[number];
export const PERMISSIONS = PLATFORMS.map((p) => `download:${p}`) as readonly string[];

export function permissionFor(platform: Platform): string {
  return `download:${platform}`;
}

export function isPlatform(value: unknown): value is Platform {
  return typeof value === "string" && (PLATFORMS as readonly string[]).includes(value);
}

export function isAction(value: unknown): value is Action {
  return typeof value === "string" && (ACTIONS as readonly string[]).includes(value);
}

/** Identificador de versão publicada (ex.: "32m1"): letras minúsculas, números e hífen. */
export function isReleaseId(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9][a-z0-9-]{0,31}$/.test(value);
}

// --- base64url (sem padding) ------------------------------------------------------------------------------------

export function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function base64UrlToBytes(text: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) throw new Error("base64url inválido");
  const padded = text.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((text.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

export function randomBase64Url(byteLength: number): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
}

// --- Códigos transportáveis --------------------------------------------------------------------------------------

const JWS_COMPACT = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

/** Tira espaços, quebras de linha e o prefixo; devolve o JWS compacto ou lança erro. */
export function unwrapCode(code: string, prefix: string): string {
  if (typeof code !== "string") throw new Error("código ausente");
  const compact = code.replace(/\s+/g, "");
  if (compact.length > MAX_CODE_LENGTH + prefix.length) throw new Error("código grande demais");
  if (!compact.startsWith(prefix)) throw new Error(`o código deve começar com ${prefix}`);
  const jws = compact.slice(prefix.length);
  if (!JWS_COMPACT.test(jws)) throw new Error("formato de código inválido");
  return jws;
}

export function wrapCode(jws: string, prefix: string): string {
  return prefix + jws;
}

// --- Chave pública do navegador ----------------------------------------------------------------------------------

export interface PublicEcJwk {
  kty: "EC";
  crv: "P-256";
  x: string;
  y: string;
}

/** Aceita só uma chave PÚBLICA EC P-256 (sem "d") e devolve apenas os campos públicos. */
export function sanitizePublicJwk(value: unknown): PublicEcJwk {
  if (!value || typeof value !== "object") throw new Error("chave pública ausente");
  const jwk = value as Record<string, unknown>;
  if ("d" in jwk) throw new Error("a chave enviada contém parte privada");
  if (jwk.kty !== "EC" || jwk.crv !== "P-256") throw new Error("a chave deve ser EC P-256");
  for (const field of ["x", "y"] as const) {
    const v = jwk[field];
    if (typeof v !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(v)) throw new Error(`coordenada ${field} inválida`);
  }
  return { kty: "EC", crv: "P-256", x: jwk.x as string, y: jwk.y as string };
}

/** Thumbprint RFC 7638 (SHA-256, base64url) da chave pública. */
export async function thumbprint(jwk: PublicEcJwk): Promise<string> {
  return calculateJwkThumbprint(jwk as JWK, "sha256");
}

// --- Solicitação --------------------------------------------------------------------------------------------------

export interface RequestClaims {
  v: number;
  rid: string;
  jkt: string;
  iat: number;
  nonce: string;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
// Validação prática de e-mail (não RFC completa): um "@", domínio com ponto, sem espaços nem caracteres de controle.
const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

export function normalizeName(name: string): string {
  return name.normalize("NFC").replace(/[\u0000-\u001f\u007f]/g, "").replace(/\s+/g, " ").trim();
}

export function validateName(name: unknown): string {
  if (typeof name !== "string") throw new Error("nome ausente");
  const clean = normalizeName(name);
  if (clean.length < 2 || clean.length > 60) throw new Error("o nome deve ter de 2 a 60 caracteres");
  return clean;
}

export function validateEmail(email: unknown): string {
  if (typeof email !== "string") throw new Error("e-mail ausente");
  const clean = email.trim().toLowerCase();
  if (clean.length > 254 || !EMAIL.test(clean)) throw new Error("e-mail inválido");
  return clean;
}

export function validateRequestClaims(payload: unknown, nowSeconds: number): RequestClaims {
  if (!payload || typeof payload !== "object") throw new Error("solicitação vazia");
  const p = payload as Record<string, unknown>;
  if (p.v !== PROTOCOL_VERSION) throw new Error("versão de protocolo desconhecida");
  if (typeof p.rid !== "string" || !UUID.test(p.rid)) throw new Error("identificador inválido");
  if (typeof p.jkt !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(p.jkt)) throw new Error("thumbprint inválido");
  if (typeof p.nonce !== "string" || !/^[A-Za-z0-9_-]{22,64}$/.test(p.nonce)) throw new Error("valor aleatório inválido");
  if (typeof p.iat !== "number" || !Number.isInteger(p.iat)) throw new Error("data de criação inválida");
  if (p.iat > nowSeconds + CLOCK_SKEW_SECONDS) throw new Error("data de criação no futuro");
  if ("name" in p || "email" in p) throw new Error("a solicitação não deve conter dados pessoais");
  return { v: PROTOCOL_VERSION, rid: p.rid, jkt: p.jkt, iat: p.iat, nonce: p.nonce };
}

// --- Licença ------------------------------------------------------------------------------------------------------

export interface LicenseClaims {
  ver: number;
  jti: string;
  iss: string;
  aud: string | string[];
  sub: string;
  perms: string[];
  cnf: { jkt: string; jwk: PublicEcJwk };
  iat: number;
  nbf: number;
  exp: number;
}

/** Confere os campos próprios da licença (assinatura, emissor, audiência e datas são conferidos pelo jwtVerify). */
export async function validateLicenseClaims(payload: unknown): Promise<LicenseClaims> {
  if (!payload || typeof payload !== "object") throw new Error("licença vazia");
  const p = payload as Record<string, unknown>;
  if (p.ver !== PROTOCOL_VERSION) throw new Error("versão de licença desconhecida");
  if (typeof p.jti !== "string" || !UUID.test(p.jti)) throw new Error("identificador da licença inválido");
  if (typeof p.sub !== "string" || !UUID.test(p.sub)) throw new Error("solicitação de origem inválida");
  for (const field of ["iat", "nbf", "exp"] as const) {
    if (typeof p[field] !== "number") throw new Error(`campo ${field} ausente`);
  }
  if (!Array.isArray(p.perms) || p.perms.length === 0 || p.perms.length > PERMISSIONS.length) throw new Error("permissões inválidas");
  const perms = p.perms.map((x) => {
    if (typeof x !== "string" || !PERMISSIONS.includes(x)) throw new Error("permissão desconhecida");
    return x;
  });
  const cnf = p.cnf as Record<string, unknown> | undefined;
  if (!cnf || typeof cnf !== "object") throw new Error("vínculo com o navegador ausente");
  const jwk = sanitizePublicJwk(cnf.jwk);
  if (typeof cnf.jkt !== "string" || (await thumbprint(jwk)) !== cnf.jkt) throw new Error("thumbprint da licença não confere");
  return {
    ver: PROTOCOL_VERSION, jti: p.jti, iss: String(p.iss), aud: p.aud as string | string[], sub: p.sub,
    perms, cnf: { jkt: cnf.jkt, jwk },
    iat: p.iat as number, nbf: p.nbf as number, exp: p.exp as number,
  };
}

/** JWKS público do emissor: aceita {"keys":[…]} ou uma JWK única; só chaves EC P-256 públicas com "kid". */
export function parseIssuerJwks(value: unknown): { keys: (PublicEcJwk & { kid: string; alg: "ES256"; use: "sig" })[] } {
  const source = typeof value === "string" ? JSON.parse(value) : value;
  const list = source && typeof source === "object" && Array.isArray((source as { keys?: unknown }).keys)
    ? (source as { keys: unknown[] }).keys
    : [source];
  const keys = list.map((k) => {
    const raw = k as Record<string, unknown>;
    if (typeof raw.kid !== "string" || !/^[A-Za-z0-9_-]{8,64}$/.test(raw.kid)) throw new Error("kid ausente ou inválido");
    return { ...sanitizePublicJwk(raw), kid: raw.kid, alg: "ES256" as const, use: "sig" as const };
  });
  return { keys };
}

export function popMessage(challenge: string): Uint8Array {
  return new TextEncoder().encode(POP_CONTEXT + challenge);
}
