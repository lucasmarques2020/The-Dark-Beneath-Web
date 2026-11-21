# Publicação no Netlify

**Repositório:** `github.com/lucasmarques2020/The-Dark-Beneath-Web` (branch `main`, criado pela pessoa em 2026-11-21).
O site no Netlify é configurado pela pessoa.

## Antes do primeiro deploy

1. `npm run access:init` e `npm run access:public-keys -- --write-site`; faça commit de
   `src/security/issuer-public-keys.json` (só chaves públicas).
2. Troque `SITE_URL` em `src/content/site.ts` pelo endereço real (canonical, Open Graph, sitemap).
3. Confira as imagens (autorização de publicação das capturas; ver `CONTEUDO.md`).
4. `npm run build` sem erro.
5. Rode a **proposta de validação** de `SEGURANCA_ACESSO.md`, com a sua aprovação.

## Criar o site no Netlify (pelo painel)

1. Crie um repositório remoto privado (GitHub ou outro) e faça o push deste projeto.
2. No Netlify, escolha **Add new site → Import an existing project** e aponte para o repositório. O `netlify.toml`
   já define:
   - build: `npm run build`;
   - publicação: `dist`;
   - funções: `netlify/functions`;
   - Node 22.
3. Em **Site configuration → Environment variables**, crie, com escopo **Functions** (nunca com prefixo `VITE_`):

| Variável | Valor |
|---|---|
| `SITE_ORIGIN` | `https://<seu-site>.netlify.app` (ou o domínio próprio), sem barra no fim |
| `ACCESS_ISSUER_PUBLIC_KEY` | Saída de `npm run access:public-keys` |
| `ACCESS_REVOKED_IDS` | Vazio no começo (a variável precisa existir) |
| `DOWNLOAD_CHALLENGE_SECRET` | Aleatório, por exemplo `openssl rand -base64 48` |
| `DOWNLOAD_32M1_LINUX_X64_URL` | Link do arquivo no Drive (quando autorizar a distribuição) |

4. Faça o deploy e confira:
   - os cabeçalhos (CSP, `X-Frame-Options`);
   - `/acesso` com `noindex`;
   - `/api/access/status` respondendo 403 a uma origem errada.

## Rotas e cabeçalhos

- **Funções:** declaram o próprio caminho (`/api/access/status`, `/api/access/challenge`, `/api/access/download`),
  só POST, e têm prioridade sobre o fallback da SPA.
- **SPA:** `/*` → `/index.html` (200). As páginas pré-renderizadas (`dist/<rota>/index.html`) são servidas direto.
- **CSP:**
  - `default-src 'self'`;
  - sem scripts externos;
  - `style-src-attr 'unsafe-inline'` (estilos de atributo do Vue);
  - `frame-ancestors 'none'`;
  - `connect-src 'self'`.
- **Cache:** assets com hash, 1 ano imutável; imagens, 7 dias; `/acesso` e `/download`, `no-store`; as funções
  respondem `no-store`.
- **Limite de requisições:** cada função declara `rateLimit` (por IP e domínio). **Conferir** se o seu plano da Netlify
  oferece regras de rate limit. Sem elas, vale só o limite em memória, por instância (melhor esforço).

## Deploy de prévia

As funções exigem `Origin` igual a `SITE_ORIGIN`, então em prévias (outro domínio) elas recusam. Para validar numa
prévia, crie um contexto de deploy com o `SITE_ORIGIN` dela.

## O que nunca vai para o Netlify

Scripts administrativos (não estão em `dist`), chaves privadas, `registro.json`, arquivos `.tdblicense`, `.env`,
builds do jogo, GLBs e fontes Blender.
