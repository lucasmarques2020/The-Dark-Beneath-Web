// Ativação da licença no navegador. Confere: formato, assinatura administrativa (chave pública embarcada, ES256),
// emissor, audiência, tipo, validade, permissões, thumbprint e se a chave privada DESTE navegador corresponde à da
// licença. Serve à experiência (mostrar o estado); quem autoriza o download é a Netlify Function.

import { createLocalJWKSet, errors, jwtVerify } from "jose";
import {
  ALG, AUDIENCE, CLOCK_SKEW_SECONDS, ISSUER, LICENSE_PREFIX, LICENSE_TYP, parseIssuerJwks, unwrapCode,
  validateLicenseClaims, type LicenseClaims,
} from "@shared/security/protocol";
import issuerKeys from "@/security/issuer-public-keys.json";
import { idbDelete, idbGet, idbSet } from "./idb";
import { privateKeyMatches, type BrowserIdentity } from "./identity";

export interface StoredLicense {
  code: string;
  activatedAt: number;
}

export type LicenseCheck =
  | { state: "valida"; claims: LicenseClaims; code: string }
  | { state: "erro"; reason: string };

export function issuerConfigured(): boolean {
  return Array.isArray(issuerKeys.keys) && issuerKeys.keys.length > 0;
}

export async function checkLicense(code: string, identity: BrowserIdentity | undefined): Promise<LicenseCheck> {
  if (!issuerConfigured()) return { state: "erro", reason: "O portal ainda não foi configurado pelo desenvolvedor (chave pública ausente)." };
  let jws: string;
  try {
    jws = unwrapCode(code, LICENSE_PREFIX);
  } catch (e) {
    return { state: "erro", reason: `Código inválido: ${(e as Error).message}.` };
  }
  let payload;
  try {
    ({ payload } = await jwtVerify(jws, createLocalJWKSet(parseIssuerJwks(issuerKeys)), {
      algorithms: [ALG], issuer: ISSUER, audience: AUDIENCE, typ: LICENSE_TYP, clockTolerance: CLOCK_SKEW_SECONDS,
      requiredClaims: ["jti", "sub", "iat", "nbf", "exp"],
    }));
  } catch (e) {
    if (e instanceof errors.JWTExpired) return { state: "erro", reason: "Esta licença expirou. Peça uma nova ao desenvolvedor." };
    if (e instanceof errors.JWTClaimValidationFailed && e.claim === "nbf") return { state: "erro", reason: "Esta licença ainda não começou a valer." };
    return { state: "erro", reason: "A assinatura desta licença não confere com a do desenvolvedor." };
  }
  let claims: LicenseClaims;
  try {
    claims = await validateLicenseClaims(payload);
  } catch (e) {
    return { state: "erro", reason: `Licença inválida: ${(e as Error).message}.` };
  }
  if (!identity) return { state: "erro", reason: "Este navegador não tem a chave da solicitação. Gere uma nova solicitação aqui." };
  if (identity.jkt !== claims.cnf.jkt || !(await privateKeyMatches(identity, claims.cnf.jwk))) {
    return { state: "erro", reason: "Esta licença foi emitida para outro navegador ou perfil. Gere uma nova solicitação neste navegador." };
  }
  return { state: "valida", claims, code };
}

export async function storeLicense(code: string): Promise<void> {
  await idbSet("licenca", "atual", { code: code.replace(/\s+/g, ""), activatedAt: Date.now() } satisfies StoredLicense);
}

export const loadStoredLicense = () => idbGet<StoredLicense>("licenca", "atual");
export const removeStoredLicense = () => idbDelete("licenca", "atual");
