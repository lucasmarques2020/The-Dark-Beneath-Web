// POST /api/access/status — confere uma licença (assinatura, emissor, audiência, validade, revogação) e devolve o
// estado. Não libera nada: sem prova de posse, sem link. Serve à página /download para mostrar a situação real.
import { handle, json, readJson, verifyLicense } from "../lib/server.ts";

export default handle("access-status", async (req) => {
  const body = await readJson(req);
  const { claims } = await verifyLicense(body.license);
  return json(200, {
    ok: true,
    licenca: { id: claims.jti, nome: claims.name, permissoes: claims.perms, inicio: claims.nbf, expira: claims.exp },
  });
});

export const config = {
  path: "/api/access/status",
  method: "POST",
  // Regra de rate limit da Netlify (por IP e domínio). Ver docs/PUBLICACAO_NETLIFY.md.
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
