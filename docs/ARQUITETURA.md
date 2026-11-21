# Arquitetura

**Stack:**
- Vue 3 (Composition API, `<script setup>`), TypeScript estrito, Vite 6, Vue Router 4 (histórico HTML5, rotas sob
  demanda), SCSS com tokens em CSS Custom Properties;
- Web Crypto, IndexedDB e `jose` 6;
- Netlify Functions (formato atual: `Request`/`Response`, `config.path`);
- Node 22 para os scripts.

**Sem framework visual nem template.** Dependências de produção: `vue`, `vue-router`, `jose` e três pacotes
`@fontsource`.

```
src/
  main.ts, App.vue          aplicativo, fontes locais, diretiva v-reveal
  router/                   rotas (só a inicial no pacote principal) e SEO por rota
  views/                    páginas: Home, História, Gameplay, Bestiário, Galeria, Diário (+ nota), FAQ, Créditos,
                            Privacidade, Acesso, Download, 404
  components/ui/            AppButton, GameIcon (máscara SVG), SiteImage (srcset do manifesto), StatusBadge,
                            SectionHeading, OrnamentRule, CompassRose, ImageLightbox (<dialog>)
  components/layout/        SiteHeader (menu móvel), SiteFooter, PageIntro
  components/game/          HubHero (vídeo do HUB), GameplayClips, KrakenFeature, LoopTimeline, ResourceExplorer (abas),
                            BuildingGallery (filtro), ShipCards, CreaturePlate (pergaminho), KrakenFeature,
                            PhaseContrast (calmaria × tempestade), DevlogCard
  components/access/        AccessRequest, LicenseActivation, DownloadPanel
  composables/              useAccess (estado do acesso), useSeo, reveal
  services/                 idb (IndexedDB), identity (chave do navegador), license (conferência), api (funções)
  content/                  TODO o texto e os dados (fonte única; base para tradução)
  security/                 issuer-public-keys.json (só chaves PÚBLICAS)
  types/                    tipos do conteúdo e da diretiva
shared/security/protocol.ts protocolo comum a navegador, funções e scripts
netlify/functions/          access-status, access-challenge, access-download (.mts)
netlify/lib/server.ts       validação, configuração com falha segura, licença, desafio, prova de posse
scripts/admin/core.ts       núcleo administrativo (chave, conferência, emissão, revogação)
scripts/admin/access.ts     CLI administrativo (Node, local)
scripts/admin/app/          TDB Licenças: interface local (127.0.0.1 + token) e empacotar_appimage.sh
scripts/build/              preparar_imagens.py (WebP a partir do jogo), prerender-meta.ts (<head>, sitemap)
public/images/              imagens geradas (WebP) e a de compartilhamento
```

## Decisões

- **Pré-renderização leve:** depois do `vite build`, um `index.html` por rota pública com título, descrição,
  canonical, Open Graph e Twitter, além de `sitemap.xml` e `robots.txt`. O conteúdo é montado pelo Vue. Uma
  pré-renderização completa (SSG) precisaria de outra dependência; fica para depois, se o SEO pedir.
- **Imagens:** WebP em larguras responsivas, dimensões no HTML (sem salto de layout), `loading="lazy"`.
  O manifesto fica em `src/content/image-manifest.json`.
- **Código separado:** cada página é um pedaço. A criptografia (`jose`) só carrega nas páginas de acesso.
- **Animações em CSS**, todas desligadas por `prefers-reduced-motion`. Sem canvas nem WebGL. O tentáculo usa a folha
  de quadros do próprio menu do jogo.
- **Visualizador 3D:** não incluído. Se for criado, deve ser sob demanda, com modelos otimizados para a web, nunca
  os GLBs originais do jogo.

## Comandos

```bash
npm install
npm run dev          # http://localhost:5173 (as funções exigem `netlify dev`, que não está instalado)
npm run build        # typecheck + build + pré-renderização
npm run preview
npm run images       # regenera public/images a partir do projeto do jogo
```
