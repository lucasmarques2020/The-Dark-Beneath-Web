# Distribuição pelo Google Drive

Nada foi configurado no Drive. Os passos abaixo são seus.

## Preparar o arquivo

1. Envie o AppImage para uma pasta do seu Drive.
2. Em **Compartilhar → Acesso geral**, deixe **Restrito**. Nunca use "Qualquer pessoa com o link" como estratégia
   principal.
3. Copie o link do arquivo (`https://drive.google.com/file/d/…/view`) e cole na variável
   `DOWNLOAD_32M1_LINUX_X64_URL` do Netlify (escopo Functions).
4. Em `src/content/releases.json`, mude o pacote para `"publicado": true` e faça um novo deploy. Só então o botão
   aparece.

## Aprovar um amigo

1. Receba o código `TDB-REQ-…` e confirme por outro canal quem mandou.
2. `npm run access:grant -- --request "…" --expires-in 90d`.
3. No Drive, compartilhe o arquivo com o **e-mail que a pessoa informou na conversa**, como leitor.
4. Envie a licença (código ou `.tdblicense`).

A licença do site **não** dá permissão no Drive, e a permissão no Drive não depende do site: as duas são necessárias.

## Revogar

1. `npm run access:revoke -- --id <jti>`.
2. `npm run access:export-revocations` → atualize `ACCESS_REVOKED_IDS` no Netlify → novo deploy.
3. **Remova o e-mail do compartilhamento no Drive.**

Um arquivo já baixado não pode ser recolhido.

## Por que o Drive

O arquivo grande não passa pelas Netlify Functions: elas só autorizam e devolvem a referência. O download e o controle
de quem pode abrir ficam com o Google Drive.
