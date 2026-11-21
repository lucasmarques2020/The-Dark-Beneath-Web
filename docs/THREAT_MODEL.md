# Modelo de ameaças: portal de acesso antecipado

**Ativos:**
- o arquivo do jogo (no Google Drive);
- o link do Drive;
- a chave administrativa privada;
- o registro de licenças (anotações de quem pediu e e-mails do Drive; os códigos em si não levam dados pessoais);
- as chaves privadas dos navegadores;
- a disponibilidade do portal.

**Fronteiras:**
- navegador (não confiável);
- Netlify Functions (confiável, sem estado);
- variáveis de ambiente do Netlify;
- computador do administrador;
- Google Drive (autoridade final do arquivo).

| # | Ameaça | Mitigação | Risco residual |
|---|---|---|---|
| 1 | Licença forjada | Assinatura ES256 conferida no servidor com o JWKS do emissor; algoritmo fixo; `iss`, `aud` e `typ` conferidos | Só com a chave privada administrativa (ver 8) |
| 2 | Licença de outra pessoa usada em outro navegador | Prova de posse: o desafio é assinado pela chave privada do navegador, presa à licença por `cnf.jkt` | Navegador comprometido (ver 10) |
| 3 | Replay da chamada de download | Desafio de 90 s preso a licença, chave, versão, plataforma e ação | Sem nonce consumido, a reapresentação dentro de 90 s é possível. Só serve a quem já tem a chave. Proposta: Netlify Blobs |
| 4 | Pedir link de versão ou plataforma não publicada, ou URL arbitrária | Lista fechada (`releases.json`, `publicado: true`), permissão `download:<plataforma>`, URL só do ambiente e só do Google Drive | — |
| 5 | Link do Drive vazado | O Drive fica em modo Restrito: só os e-mails aprovados abrem | Quem tem acesso pode repassar o arquivo baixado (sem DRM) |
| 6 | Licença revogada ainda usada | `ACCESS_REVOKED_IDS` conferida em toda chamada; expiração obrigatória | Vale só depois do redeploy. A remoção no Drive é a revogação definitiva |
| 7 | Chamadas de outros sites (CSRF) e abuso | `Origin` exato, `Sec-Fetch-Site`, só POST JSON, corpo de 12 KB, limite por IP (Netlify `rateLimit` e memória) | Limite em memória é por instância; o `rateLimit` depende do plano |
| 8 | Vazamento da chave administrativa | Fora do Git, do site e do deploy; PKCS#8 cifrada com senha; pasta 700, arquivos 600; o script recusa pasta dentro do projeto | Computador do administrador comprometido. Rotação por `kid` (`access:rotate`) e backup cifrado |
| 9 | Vazamento do registro (dados pessoais) | Fora do Git (`.gitignore` e local fora do projeto), arquivo 600 | Backup mal guardado |
| 10 | Navegador comprometido | Chave não exportável (Web Crypto) | Malware ou extensão podem usar a chave dentro do navegador |
| 11 | Configuração ausente ou errada | Falha segura (503) sem detalhes | Indisponibilidade até corrigir |
| 12 | Vazamento por logs | Nada sensível registrado (só tipo de erro e 8 caracteres do `jti`) | — |
| 13 | Clickjacking ou injeção no site | CSP restrita (`script-src 'self'`), `frame-ancestors 'none'`, `X-Frame-Options DENY`, sem `v-html` | `style-src-attr 'unsafe-inline'` (estilos de atributo do Vue) |
| 14 | Engenharia social: pedido falso | Aprovação manual; a ferramenta confere a assinatura e mostra data, thumbprint e licenças anteriores da mesma chave | Confirmar por outro canal quem enviou |
| 15 | Indexação das páginas privadas | `noindex` e fora do sitemap | `noindex` não é segurança: a proteção está nas funções |
