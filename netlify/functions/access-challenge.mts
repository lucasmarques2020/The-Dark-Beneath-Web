// POST /api/access/challenge — {license, release, platform, action} → desafio de curta duração (HMAC), preso à
// licença (jti), à chave do navegador (jkt), à versão, à plataforma e à ação. A licença é conferida antes.
import {
  handle, issueChallenge, json, parseAction, readJson, requirePermission, requirePublishedPackage, verifyLicense,
} from "../lib/server.ts";

export default handle("access-challenge", async (req) => {
  const body = await readJson(req);
  const action = parseAction(body.action);
  const { release, platform } = requirePublishedPackage(body.release, body.platform);
  const { claims } = await verifyLicense(body.license);
  requirePermission(claims, platform);
  const { challenge, expiresAt } = await issueChallenge(claims, release, platform, action);
  return json(200, { ok: true, desafio: challenge, expira: expiresAt });
});

export const config = {
  path: "/api/access/challenge",
  method: "POST",
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
