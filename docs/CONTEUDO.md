# Conteúdo do site

## Fonte da verdade

O conteúdo foi extraído do projeto do jogo em 2026-11-21, no commit `2c9a38e`, e atualizado em 2026-12-13 até a Etapa
32M.50 (`74fdbb7`). Daqui em diante, cada etapa do jogo atualiza o site junto (README do jogo, diário, `releases.json` e
`game.ts`):

| Conteúdo | Origem no jogo |
|---|---|
| Recursos | `ResourceStock.DISPLAY_NAMES` |
| Construções | `BuildingLevels.CATALOG` e `display_name` das cenas |
| Embarcações | `Dock` e cenas (`capacity`) |
| Habilidades | `Unit.SKILL_NAMES` |
| Livros | `SageBooks`, `Manuscript` |
| Criaturas | `Bestiary.CREATURES` |
| Partida e perigo | `GameController` |
| Tempestade | `StormController` |
| Modos do Kraken | `CreatureSpawner` |
| Visão | GDD |
| Histórico | `RESUMO_ETAPAS.md` e `README.md` do jogo ("Últimas mudanças") |

**Arquivos do site:**
- `src/content/game.ts`: pitch, pilares, ciclo, objetivos, recursos, construções, embarcações, habilidades,
  conhecimento, exploração e fases;
- `src/content/creatures.ts`: Bestiário;
- `src/content/gallery.ts`, `src/content/devlog/entries.json`, `faq.ts`, `credits.ts`, `site.ts` (páginas e SEO),
  `releases.json`.

## Situações

| Situação | Significado |
|---|---|
| `disponivel` | Está no build de teste mais recente distribuído no acesso antecipado (build-06, Etapa 32M.50) |
| `implementado` | Está no código mais recente, ainda sem build |
| `em-desenvolvimento` | Em trabalho; pode mudar (ex.: correção do minimapa) |
| `planejado` | Previsto no design, não implementado (ex.: campanha e legado, Biblioteca em três níveis) |

**Itens marcados `implementado` (2026-12-13):** nenhum novo; os da 32M.2 a 32M.4 (naufrágios junto às descobertas, torres
e arpões contra os braços do Kraken, corpo do Kraken com esqueleto) estão no build-04 e passaram a `disponivel`.

**O que o site NÃO afirma:**
- que existe vitória ou campanha;
- que o minimapa está corrigido;
- que os novos modelos da Casa e do Armazém estão integrados;
- requisitos mínimos;
- que as versões para Windows ou macOS foram testadas (existem no build-06, sem validação em máquina real).

## Regras editoriais

- **Bestiário:** só "Comportamento" e "Origem" (textos do jogo). O "Ponto fraco" nunca é publicado. Duas criaturas
  aparecem só como silhueta (o Arauto foi revelado na 32M.50).
- **Balanceamento:** números só onde ajudam (tripulação), marcados com a versão (`DATA_VERSION`).
- **História:** o canônico são os registros do Bestiário e a visão do GDD. O que está em aberto fica numa seção
  "Ainda não canônico".
- **Diário:** resumos públicos, sem caminhos, nomes de usuário, commits completos ou logs.

## Materiais (licenças)

**Usados:**
- camadas do menu inicial (renders dos modelos próprios);
- pergaminho (gerado);
- ilustrações do Bestiário (as do Kraken derivam de Thal'Zuur, CC BY 4.0, creditado);
- ícones game-icons.net (CC BY 3.0, creditados) e ícones próprios;
- fontes OFL (Cinzel, Cormorant Garamond, IM Fell English, servidas pelo site);
- **capturas e clipes do código atual** (etapa 32M.4), gravados no workspace isolado com `scripts/capture/`
  (WEB.1.1);
- logo, moldura do minimapa e o vídeo/quadro do HUB (liberados pela pessoa em 2026-11-21);
- ilustração e silhueta do Caranguejo gigante (Pigcraft, CC BY 4.0, gerado por IA/Tripo; liberadas em 2026-11-21,
  WEB.1.2, com crédito).

**Não usados:**
- o vídeo antigo de abertura (KlingAI, marca visível);
- GLBs, texturas de terceiros e builds.

**Pendente de você:** autorizar a publicação das capturas de tela e do material do diário.

## Atualização

- **Imagens:** `npm run images` (só lê o projeto do jogo).
- **Capturas novas:** acrescentar em `scripts/build/preparar_imagens.py` (`GALLERY`) e em `src/content/gallery.ts`.
- **Textos:** editar `src/content`.
- **Tradução futura:** todo o texto está em `src/content`. Duplicar por idioma e escolher pelo caminho (`/en/...`).

## Capturas e clipes (WEB.1.1)

Autorizado pela pessoa em 2026-11-21: rodar o jogo **só no workspace isolado** (`revisoes/ws-32f2/ws`, cópia do
código atual), sem saves reais.

1. `scripts/capture/capturar_site.gd` + `captura.tscn`: cena que monta uma vila por código (semente 42, sem névoa nem
   criaturas sorteadas) e captura. Roda como **cena principal**, não como `--script`, para os autoloads carregarem.
2. **Fotos:** `godot --path . res://capturas_site/captura.tscn -- fotos <pasta>` (1920 × 1080). Menu: `-- menu <pasta>`.
3. **Clipes:** `scripts/capture/gravar_clipes.sh [clipe…]`. Usa o Movie Maker da Godot (30 qps fixos) e converte para
   MP4 H.264 sem áudio pelo Blender (`quadros_para_video.py`; o sistema não tem ffmpeg). Apaga os quadros brutos depois.
4. **Vídeo do HUB:** `video_para_site.py` (Blender), sem o áudio original. 1280 px (`TDB_QUALIDADE=LOW`) e 768 px
   (`VERYLOW`).
5. `npm run images`: copia e otimiza para `public/` (WebP responsivo; os vídeos como estão).

**Saídas intermediárias:** em `revisoes/capturas-web/` (fora do repositório, com `.trackerignore`).

**Rótulo nas páginas:** "Código atual · etapa 32M.4". Não é a versão para download (32M.1).
