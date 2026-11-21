# Segurança do acesso antecipado

**Estado:** implementado e compilado (typecheck e build sem erro). **Nenhum teste foi executado**: nem o fluxo no
navegador, nem as funções, nem os scripts administrativos. A proposta de validação está no fim deste documento e
depende da sua aprovação.

## Visão geral

O site é público. A distribuição não é. Não existe cadastro com senha:

1. **Solicitação.** Com um clique, o navegador do amigo gera uma chave ECDSA P-256 **não exportável**, guarda no
   IndexedDB e assina uma solicitação (`TDB-REQ-…`) com ela. O amigo envia o código à mão (ex.: WhatsApp, em
   conversa particular), junto com o e-mail do Google Drive.
2. **Licença.** O administrador confere o código no próprio computador, no AppImage **TDB Licenças** ou na linha
   de comando, e emite uma licença (`TDB-LIC-…`), assinada
   com a **chave administrativa** (ES256). A licença é presa à chave do navegador pelo thumbprint (`cnf.jkt`).
3. **Ativação.** O navegador confere a licença localmente (assinatura, validade, chave) e a guarda no IndexedDB.
4. **Download.** O navegador pede um **desafio** à função, assina com a chave privada (**prova de posse**) e recebe o
   link do Google Drive. O arquivo continua restrito aos e-mails aprovados no Drive.

## Algoritmos e formatos (sem criptografia própria)

| Uso | Algoritmo | Onde |
|---|---|---|
| Chave do navegador | ECDSA P-256 (Web Crypto), privada não exportável | IndexedDB do navegador |
| Solicitação | JWS compacto ES256 (`typ` `tdb-request+jwt`), chave pública no cabeçalho `jwk` | `shared/security/protocol.ts`, `src/services/identity.ts` |
| Identidade da chave | Thumbprint RFC 7638, SHA-256, base64url | `jose.calculateJwkThumbprint` |
| Licença | JWT ES256 (`typ` `tdb-license+jwt`, `kid` da chave administrativa) | `scripts/admin/core.ts` |
| Desafio | JWT HS256 (`typ` `tdb-challenge+jwt`), segredo só no servidor, 90 s | `netlify/lib/server.ts` |
| Prova de posse | ECDSA P-256 / SHA-256 sobre `TDB-POP-v1.` + desafio | navegador assina, função verifica |
| Chave administrativa | EC P-256; privada em PKCS#8 cifrada (AES-256-CBC, senha) | `~/.config/the-dark-beneath-access/` |

Biblioteca: `jose` 6. Os algoritmos aceitos são fixos em cada verificação (`algorithms: ["ES256"]` ou `["HS256"]`).
Base64 só como transporte, nunca como proteção.

## Conteúdo dos códigos

Protocolo **v2** (WEB.1.2): os códigos não levam nome nem e-mail. A identificação de quem pediu fica só na conversa
e na anotação do registro local do administrador.

**Solicitação** (`TDB-REQ-` + JWS):
- carga: `v`, `rid` (UUID), `jkt`, `iat`, `nonce` (uma solicitação com `name` ou `email` é recusada);
- cabeçalho: `alg`, `typ`, `jwk` (pública).

**Licença** (`TDB-LIC-` + JWT):
- `ver`, `jti` (UUID), `iss` `the-dark-beneath`, `aud` `tdb-early-access`, `sub` (o `rid`);
- `perms` (`download:linux-x64`, `download:windows-x64`, `download:macos`);
- `cnf.jkt` e `cnf.jwk`;
- `iat`, `nbf`, `exp`;
- cabeçalho com `kid`.

Os códigos não têm nada secreto nem pessoal: quem decodificar vê só identificadores aleatórios, a chave pública do
navegador, as plataformas e a validade. A segurança vem da **assinatura** e da **posse da chave privada**:

- o site só tem a chave **pública** do administrador. Ele consegue dizer se um código é válido, mas ninguém que baixe
  o site consegue **criar** um código válido nem alterar um (a assinatura deixa de conferir);
- um código copiado não serve em outro navegador: o download exige assinar um desafio com a chave privada que só
  existe no navegador que fez o pedido.

Um "hash" conferido pelo site (sem assinatura) não teria essa propriedade: o que o site usa para conferir estaria no
próprio site, e qualquer um poderia fabricar códigos. Por isso a conferência é por assinatura digital.

## Conferências

**Navegador** (`src/services/license.ts`), só para a experiência:
- formato, assinatura com a chave pública embarcada (`src/security/issuer-public-keys.json`);
- emissor, audiência, tipo, `nbf` e `exp` (com 120 s de tolerância);
- campos e permissões;
- thumbprint;
- e que a chave privada guardada corresponde à `cnf.jwk` (assina e verifica um teste).

Não há booleano de "autenticado": a licença é reconferida a cada carga.

**Servidor** (`netlify/lib/server.ts`), autoridade real, em toda chamada:
- só POST, `Origin` igual a `SITE_ORIGIN`, recusa `Sec-Fetch-Site: cross-site`;
- JSON com no máximo 12 KB;
- código com no máximo 4 KB;
- licença: assinatura (JWKS de `ACCESS_ISSUER_PUBLIC_KEY`), `iss`, `aud`, `typ`, datas, campos, permissões,
  thumbprint e **revogação** (`ACCESS_REVOKED_IDS`);
- versão e plataforma **conhecidas e publicadas** (`src/content/releases.json`, `publicado: true`);
- desafio: HMAC, prazo, emissor, audiência e vínculo (`lic`, `jkt`, `rel`, `plat`, `act`);
- prova de posse: assinatura ECDSA com a `cnf.jwk` da licença;
- link: **só** da variável `DOWNLOAD_<VERSÃO>_<PLATAFORMA>_URL`, e só se for HTTPS do Google Drive. O cliente nunca
  envia URL.

**Falha segura:** sem `SITE_ORIGIN`, `ACCESS_ISSUER_PUBLIC_KEY`, `ACCESS_REVOKED_IDS` (pode ser vazia, mas precisa
existir) ou `DOWNLOAD_CHALLENGE_SECRET` (32 bytes ou mais), a função responde 503 sem detalhes.

**Respostas:** `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, erros genéricos.

**Logs:** nunca a licença, a chave nem a URL. Só o tipo do erro e os 8 primeiros caracteres do `jti`.

## Vínculo ao navegador

- A chave é do **navegador e do perfil**, não da pessoa nem do computador.
- Outro navegador, outro perfil, modo anônimo ou dados apagados significam outra chave: é preciso nova solicitação
  e nova licença.
- Cada dispositivo pode ter a sua licença; o administrador decide quantas emite.
- Não há compartilhamento de chave entre dispositivos, fingerprinting, cookies nem dados de hardware.

## Expiração

Toda licença expira (padrão de 90 dias; opções de 7, 30, 90 ou 365 dias, ou uma data, até 730 dias). A expiração vale
no navegador e no servidor.

## Revogação

- `npm run access:revoke -- --id <jti>` marca no registro local.
- `npm run access:export-revocations` gera `ACCESS_REVOKED_IDS=…`.
- **A revogação só vale no site depois de atualizar a variável no Netlify e fazer um novo deploy.** Não é instantânea.
- **A revogação definitiva** é tirar a permissão do e-mail no Google Drive. Quem já baixou o arquivo continua com ele.

## Limites (o que este mecanismo NÃO faz)

- Não impede a redistribuição de um arquivo já baixado. Não há DRM no jogo.
- Não comprova a identidade da pessoa: a aprovação é manual. Confira por outro canal quem mandou o código.
- **Replay do desafio:** sem armazenamento de nonce, o mesmo desafio assinado pode ser reapresentado **dentro dos
  90 s**. Só o detentor da chave produz a assinatura, e o resultado é o mesmo link para a mesma licença; ainda assim,
  não há proteção completa contra reutilização. Para uso único: Netlify Blobs com escrita condicional (proposta).
- O limite de requisições em memória é por instância. O limite real depende da regra `rateLimit` da Netlify
  (conferir se o seu plano a oferece).
- Um navegador comprometido (extensão maliciosa, malware) pode usar a chave dentro dele, embora não possa exportá-la.
- O link do Drive, uma vez entregue, pode ser repassado. Ele só funciona para os e-mails com permissão no Drive.

## Proposta de validação (NÃO executada; pede sua aprovação)

Ambiente: `netlify dev` local, com uma chave administrativa **de teste** em `TDB_ACCESS_HOME` temporário (nunca a
real) e URLs de Drive de teste.

1. **Solicitação:**
   - gera um código, recarrega a página e confere que ele continua;
   - confere que o `jwk` do cabeçalho não tem `d`.
2. **Emissão:**
   - `access:grant` aceita um código válido;
   - recusa um código adulterado (troca de um caractere da carga) e um com o thumbprint trocado.
3. **Ativação:**
   - a licença válida ativa;
   - num outro perfil é recusada ("outro navegador");
   - a licença expirada é recusada;
   - a licença assinada por outra chave é recusada.
4. **Download:**
   - com tudo certo, a função devolve o link;
   - sem prova (assinatura aleatória), 401;
   - desafio de outra plataforma ou versão, 401;
   - desafio vencido (depois de 90 s), 401;
   - licença revogada (depois de atualizar a variável), 403;
   - versão com `publicado: false`, 404;
   - `Origin` diferente, 403;
   - corpo acima de 12 KB, 413;
   - variáveis ausentes, 503.
5. **Logs:** conferir que nenhuma licença, chave ou URL aparece.
6. **Cabeçalhos** do deploy de prévia: CSP, `frame-ancestors`, `no-store` nas funções e `noindex` em
   `/acesso` e `/download`.
