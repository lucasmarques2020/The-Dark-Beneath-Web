---
name: liberar-versao
description: Disponibiliza uma nova versão do jogo no portal de acesso antecipado (releases.json, variável do link no Netlify, Google Drive e diário), sem tocar nos componentes e sem publicar automaticamente. Usar quando a pessoa pedir para colocar uma versão nova no site.
---

# Liberar versão no portal

Siga `docs/ATUALIZACAO_VERSOES.md`. Resumo:

1. Leia o `MANIFESTO_BUILD.json` e o `SHA256SUMS.txt` da build no projeto do jogo (só leitura): arquivo, tamanho,
   SHA-256, commit e etapa. Confira os números, nunca os digite de memória.
2. Acrescente a versão no começo de `src/content/releases.json`, atualize `atual` e `desenvolvimento`. Deixe
   `publicado: false` até a pessoa autorizar.
3. Diga à pessoa o nome exato da variável (`DOWNLOAD_<ID>_<PLATAFORMA>_URL`) para criar no Netlify (escopo
   Functions). Nunca coloque a URL no repositório.
4. Escreva a nota do diário (`src/content/devlog/entries.json`, `availability: "publicada"`), em linguagem pública e
   sem caminhos ou dados internos.
5. `npm run build`. Não faça deploy nem push sem autorização.
6. Lembre o fluxo do Drive: modo Restrito, compartilhar com os e-mails aprovados.
