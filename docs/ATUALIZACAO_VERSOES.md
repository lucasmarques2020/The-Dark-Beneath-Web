# Disponibilizar uma nova versão

As versões são **dados**, não componentes. Para publicar uma versão não é preciso tocar no Vue.

## Público × privado

| Onde | O quê |
|---|---|
| `src/content/releases.json` (público, vai no site) | id, nome, etapa, commit, data, canal, status, resumo, mudanças, requisitos e pacotes (plataforma, formato, arquivo, tamanho, SHA-256, `publicado`) |
| Variáveis do Netlify (privadas, só nas funções) | `DOWNLOAD_<ID>_<PLATAFORMA>_URL`, por exemplo `DOWNLOAD_32N1_LINUX_X64_URL` |
| Licença de cada pessoa | Permissões `download:<plataforma>` |

## Passo a passo

1. Gere e confira o pacote no projeto do jogo (fluxo do jogo; o site não gera builds).
2. Copie do `MANIFESTO_BUILD.json` e do `SHA256SUMS.txt` da build: nome do arquivo, tamanho em bytes, SHA-256 e
   commit.
3. Acrescente a versão em `releases.json`, no **começo** da lista. Mude `"atual"` para o id novo.
4. Atualize `"desenvolvimento"` (etapa, commit, data, nota) para refletir o código mais recente.
5. Envie o arquivo ao Drive (modo Restrito) e crie a variável `DOWNLOAD_<ID>_<PLATAFORMA>_URL` no Netlify.
6. Mude `"publicado": true` no pacote só depois de autorizar a distribuição.
7. Escreva uma nota no diário (`src/content/devlog/entries.json`), com `"availability": "publicada"`.
8. `npm run build` e deploy.

Plataformas sem pacote ficam com `"publicado": false` e um texto em `"indisponivel"` ("Em breve", "Sem previsão").

## Versão 32M.1 (preparada, não liberada)

**Conferido com o manifesto local** (`builds/teste-1d1c6a1-32m1-*/MANIFESTO_BUILD.json` e `SHA256SUMS.txt`):

| Campo | Valor |
|---|---|
| Arquivo | `TheDarkBeneath-linux-x86_64-1d1c6a1-32m1-test.AppImage` |
| Tamanho | 312.543.736 bytes |
| SHA-256 | `b4e4125c57dfe521497b08cbf7fbae8f748429720fb3336def6815e5eb38e955` |
| Commit | `1d1c6a1` |

Está com `"publicado": false` até você configurar o link e autorizar. O código mais recente (`2c9a38e`, 32M.4) ainda
não tem pacote.
