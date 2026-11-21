# Direção artística do site

**Temas:** medieval, marítimo, tropical, sombrio, misterioso, estratégico; exploração, sobrevivência e horror das
profundezas. O site deve parecer uma extensão do jogo, não um SaaS.

## Paleta (tokens em `src/assets/styles/_tokens.scss`)

| Token | Cor | Origem |
|---|---|---|
| `--c-abismo` | `#080F13` | Pedida (o jogo usa `#071216`) |
| `--c-oceano` | `#10232C` | Pedida |
| `--c-mar-profundo` | `#24434A` | Pedida (jogo `#263E42`) |
| `--c-agua-costeira` | `#426763` | Pedida |
| `--c-ouro` | `#B99A64` | Pedida (latão do jogo `#B79A63`) |
| `--c-ouro-claro` | `#E2CF9A` | Jogo (`GOLD_BRIGHT`), suavizado |
| `--c-pergaminho` | `#D7C7A6` | Pedida (jogo `#D9CFB6`) |
| `--c-papel` | `#DCC9A0` | Jogo (`PAPER`, pranchas do Bestiário) |
| `--c-sepia` | `#3A2A1B` | Jogo (tinta do Bestiário) |
| `--c-perigo` | `#783B36` | Pedida (ferrugem do jogo `#9D5148`) |
| `--c-marfim` | `#E1DDD1` | Pedida (texto) |
| `--c-bio` | `#6FB3A9` | Jogo (`GLOW`, dessaturado): uso raro, bioluminescência |

Sem neon, sem gradientes "tech", pouca saturação.

## Tipografia (OFL 1.1, servidas pelo site)

- **Cinzel:** títulos e rótulos (a mesma do jogo).
- **Cormorant Garamond:** textos (500, corpo maior: o olho da fonte é pequeno). Escolhida em 2026-11-21.
- **IM Fell English:** Bestiário e citações (a mesma dos manuscritos do jogo).

## Elementos

- Ícones do jogo (game-icons e próprios), coloridos por máscara.
- Ornamento de régua com losango, rosa dos ventos e molduras finas de latão (duplas, discretas).
- Pergaminho do jogo nas pranchas do Bestiário e nas citações.
- Cantos quase retos (2 px): pouca "carta arredondada".
- O Kraken é o eixo da identidade: abertura, destaque próprio, ilustração e silhueta.

## Movimento

- Névoa e ondas em CSS.
- Tentáculo em folha de quadros (a 4,6 qps, como o menu do jogo).
- Parallax moderado na abertura.
- Entrada das seções (`v-reveal`).
- Chuva e relâmpago na seção de tempestade.

Tudo desligado com `prefers-reduced-motion`. Sem vídeo automático e sem som.

## Pendências visuais

- **Logo oficial:** usado no cabeçalho, na abertura e na imagem de compartilhamento (liberado em 2026-11-21).
- **HUB:** o vídeo do menu inicial é o fundo da abertura (sem áudio; com movimento reduzido ou economia de dados, fica
  o quadro parado).
- **Moldura do minimapa:** moldura circular de imagens (`FramedImage`, disco medido no alfa).
- **Botões:** como os do menu do jogo (painel petróleo, borda de latão dupla, brilho do abismo ao passar).
- **Trailer:** não existe ainda.
