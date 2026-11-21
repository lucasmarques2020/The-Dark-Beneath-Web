// Identidade criptográfica DESTE navegador (perfil): um par ECDSA P-256 gerado aqui, com a chave privada NÃO
// exportável guardada no IndexedDB. Não identifica a pessoa nem o computador: outro navegador, outro perfil ou dados
// apagados = outra identidade (nova solicitação). Sem fingerprinting, sem cookies, sem dados de hardware.

import { CompactSign } from "jose";
import {
  ALG, PROTOCOL_VERSION, REQUEST_PREFIX, REQUEST_TYP, bytesToBase64Url, popMessage, randomBase64Url,
  sanitizePublicJwk, thumbprint, validateEmail, validateName, wrapCode, type PublicEcJwk,
} from "@shared/security/protocol";
import { idbDelete, idbGet, idbSet } from "./idb";

export interface BrowserIdentity {
  rid: string;
  privateKey: CryptoKey;
  publicJwk: PublicEcJwk;
  jkt: string;
  name: string;
  email: string;
  createdAt: number;
  requestCode: string;
}

const KEY = "atual";

export function cryptoAvailable(): boolean {
  return typeof window !== "undefined" && window.isSecureContext && !!window.crypto?.subtle && typeof indexedDB !== "undefined";
}

export async function loadIdentity(): Promise<BrowserIdentity | undefined> {
  return idbGet<BrowserIdentity>("identidade", KEY);
}

/** Gera a chave do navegador e a solicitação assinada por ela (TDB-REQ-…). Substitui uma identidade anterior. */
export async function createIdentity(rawName: string, rawEmail: string): Promise<BrowserIdentity> {
  const name = validateName(rawName);
  const email = validateEmail(rawEmail);
  const pair = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, ["sign", "verify"])) as CryptoKeyPair;
  const publicJwk = sanitizePublicJwk(await crypto.subtle.exportKey("jwk", pair.publicKey));
  const jkt = await thumbprint(publicJwk);
  const rid = crypto.randomUUID();
  const iat = Math.floor(Date.now() / 1000);
  const payload = { v: PROTOCOL_VERSION, rid, name, email, jkt, iat, nonce: randomBase64Url(24) };
  const jws = await new CompactSign(new TextEncoder().encode(JSON.stringify(payload)))
    .setProtectedHeader({ alg: ALG, typ: REQUEST_TYP, jwk: publicJwk })
    .sign(pair.privateKey);
  const identity: BrowserIdentity = {
    rid, privateKey: pair.privateKey, publicJwk, jkt, name, email, createdAt: iat * 1000, requestCode: wrapCode(jws, REQUEST_PREFIX),
  };
  await idbSet("identidade", KEY, identity);
  await idbDelete("licenca", KEY);
  return identity;
}

export async function forgetIdentity(): Promise<void> {
  await idbDelete("licenca", KEY);
  await idbDelete("identidade", KEY);
}

/** Assina o desafio do servidor (prova de posse): ECDSA P-256 / SHA-256, assinatura r||s em base64url. */
export async function signChallenge(identity: BrowserIdentity, challenge: string): Promise<string> {
  const signature = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, identity.privateKey, popMessage(challenge));
  return bytesToBase64Url(new Uint8Array(signature));
}

/** Confere, só aqui, que a chave privada guardada corresponde a uma chave pública (assina e verifica um teste). */
export async function privateKeyMatches(identity: BrowserIdentity, publicJwk: PublicEcJwk): Promise<boolean> {
  const probe = crypto.getRandomValues(new Uint8Array(32));
  const signature = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, identity.privateKey, probe);
  const key = await crypto.subtle.importKey("jwk", { ...publicJwk, ext: true }, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  return crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, signature, probe);
}
