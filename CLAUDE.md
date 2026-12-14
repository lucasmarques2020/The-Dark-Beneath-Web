# The Dark Beneath — site (instruções do projeto web)

Site oficial e portal privado de acesso antecipado do jogo. Comunicação em português do Brasil.
O jogo fica em `../novo-projeto-de-jogo` (Godot): este projeto **só lê** materiais de lá (`npm run images`), nunca
altera.

## Regras

1. **Conteúdo verdadeiro:** tudo vem do jogo (`docs/CONTEUDO.md`). Não inventar funcionalidade, vitória, requisito
   ou plataforma. Usar as situações `disponivel`, `implementado`, `em-desenvolvimento` e `planejado`. Não confundir a
   versão para download (`releases.json → atual`) com o código mais recente (`desenvolvimento`).
2. **Bestiário:** nunca publicar o "Ponto fraco" nem dados de debug.
3. **Licenças:** só materiais com licença compatível e creditados (`/creditos`). Logo, moldura do minimapa e o vídeo
   do HUB (Gemini) foram liberados pela pessoa em 2026-11-21 (WEB.1.1). A ilustração do Caranguejo gigante foi
   liberada em 2026-11-21 (WEB.1.2). Continuam fora: áudios de
   criaturas, The Wharf, o vídeo antigo de abertura (KlingAI).
4. **Segredos:** chave privada, registro de licenças, `.env` e `.tdblicense` fora do Git e de `dist/`. Nunca usar
   `VITE_*` para nada privado. URLs do Drive só em variáveis das funções.
5. **Segurança:** não enfraquecer conferências, não aceitar URL do cliente, manter a falha segura e os algoritmos
   fixos. Mudanças no protocolo: atualizar `shared/security/protocol.ts`, `docs/SEGURANCA_ACESSO.md` e
   `docs/THREAT_MODEL.md`.
6. **Não executar** testes nem validações sem autorização explícita. Build e typecheck podem rodar.
7. **Não publicar** (deploy, repositório remoto, conta) sem autorização. Não gerar credenciais administrativas reais
   (só a pessoa roda `access:init`).
8. **Acessibilidade e movimento:** foco visível, navegação por teclado, textos alternativos e
   `prefers-reduced-motion`.
9. **Desempenho:** sem bibliotecas para efeitos simples, sem GLBs nem builds do jogo em `public/`.
10. **Capturas:** imagens e clipes do jogo só pelo roteiro `scripts/capture/` no workspace isolado
   (`revisoes/ws-capturas`: `git archive` do commit do jogo, importado, rodado por `revisoes/ws-capturas/godot.sh`), nunca no projeto principal nem com saves reais, e só com autorização para rodar o jogo.

## Acesso antecipado (desde 2026-11-21)

`/acesso` é uma candidatura de brincadeira: o formulário vai para o Netlify Forms ("candidatura", modelo em
`index.html`; o aviso por e-mail é configurado no painel, nunca no código; desde 2026-12-13 pede também o e-mail da
conta Google do candidato, para o desenvolvedor liberar a pasta do jogo no Drive) e termina num botão para o WhatsApp do
desenvolvedor (`WHATSAPP_URL` em `src/content/site.ts`). O link do jogo é mandado por ele, individualmente. O portal
de licenças saiu do site (página `/download` e código do navegador); as Functions, `shared/security` e o TDB Licenças
continuam no repositório, sem uso, e os documentos de segurança descrevem esse portal desativado.

## Comandos

`npm run dev`, `npm run build`, `npm run images`, `npm run access:*` (ver README).
