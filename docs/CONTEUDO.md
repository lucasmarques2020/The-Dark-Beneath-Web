# Conteúdo do site

## Fonte da verdade

O conteúdo foi extraído do projeto do jogo em 2026-11-21, no commit `2c9a38e`:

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
| Histórico | `RESUMO_ETAPAS.md` |

**Arquivos do site:**
- `src/content/game.ts`: pitch, pilares, ciclo, objetivos, recursos, construções, embarcações, habilidades,
  conhecimento, exploração e fases;
- `src/content/creatures.ts`: Bestiário;
- `src/content/gallery.ts`, `src/content/devlog/entries.json`, `faq.ts`, `credits.ts`, `site.ts` (páginas e SEO),
  `releases.json`.

## Situações

| Situação | Significado |
|---|---|
| `disponivel` | Está na versão 32M.1 (a última preparada para o acesso antecipado) |
| `implementado` | Está no código mais recente (32M.2 a 32M.4), sem pacote e sem avaliação no jogo |
| `em-desenvolvimento` | Em trabalho; pode mudar (ex.: correção do minimapa) |
| `planejado` | Previsto no design, não implementado (ex.: campanha e legado, Biblioteca em três níveis) |

**Itens marcados `implementado`:**
- naufrágios junto às descobertas;
- torres e arpões contra os braços do Kraken;
- corpo do Kraken com esqueleto.

**O que o site NÃO afirma:**
- que existe vitória ou campanha;
- que o minimapa está corrigido;
- que os novos modelos da Casa e do Armazém estão integrados;
- requisitos mínimos;
- versões para Windows ou macOS.

## Regras editoriais

- **Bestiário:** só "Comportamento" e "Origem" (textos do jogo). O "Ponto fraco" nunca é publicado. Três criaturas
  aparecem só como silhueta.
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
- fontes OFL (Cinzel, Source Serif 4, IM Fell English, servidas pelo site);
- capturas de desenvolvimento de 2026-11-06 (identificadas).

**Não usados:**
- `logo.png` e a moldura do minimapa (origem a confirmar);
- vídeos do menu (licenças pendentes);
- ilustração e silhueta do Caranguejo gigante (modelo Tripo/Pigcraft, licença provisória);
- GLBs, texturas de terceiros e builds.

**Pendente de você:** autorizar a publicação das capturas de tela e do material do diário.

## Atualização

- **Imagens:** `npm run images` (só lê o projeto do jogo).
- **Capturas novas:** acrescentar em `scripts/build/preparar_imagens.py` (`GALLERY`) e em `src/content/gallery.ts`.
- **Textos:** editar `src/content`.
- **Tradução futura:** todo o texto está em `src/content`. Duplicar por idioma e escolher pelo caminho (`/en/...`).
