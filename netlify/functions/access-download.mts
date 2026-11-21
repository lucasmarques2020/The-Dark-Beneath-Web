// POST /api/access/download — {license, release, platform, action, challenge, signature} → o link do Google Drive
// da versão e plataforma pedidas. Confere: licença (assinatura, emissor, audiência, validade, revogação, permissão),
// desafio (HMAC, prazo, vínculo) e a prova de posse (assinatura ECDSA do navegador sobre o desafio).
// O arquivo NÃO passa por aqui: o download é feito pelo Google Drive, que continua restrito aos e-mails aprovados.
// Sem armazenamento de nonce, um desafio pode ser reapresentado DENTRO do prazo (90 s) pelo mesmo detentor da chave
// — janela residual documentada em docs/THREAT_MODEL.md.
import {
  handle, json, parseAction, privateDownloadUrl, readJson, requirePermission, requirePublishedPackage, verifyLicense,
  verifyProof,
} from "../lib/server.ts";

export default handle("access-download", async (req) => {
  const body = await readJson(req);
  const action = parseAction(body.action);
  const { release, platform } = requirePublishedPackage(body.release, body.platform);
  const { claims } = await verifyLicense(body.license);
  requirePermission(claims, platform);
  await verifyProof(claims, body.challenge, body.signature, release, platform, action);
  const url = privateDownloadUrl(release, platform);
  console.info(`[access-download] liberado: licença ${claims.jti.slice(0, 8)}…, versão ${release}, ${platform}`);
  return json(200, { ok: true, url });
});

export const config = {
  path: "/api/access/download",
  method: "POST",
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
