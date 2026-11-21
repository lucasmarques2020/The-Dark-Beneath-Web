// Galeria: só materiais reais e liberados (docs/CONTEUDO.md, "Materiais").
// As capturas são de desenvolvimento (roteiro visual, 2026-11-06), anteriores à versão 32M.1: a aparência atual
// difere em vários pontos. Espaço para novas capturas: acrescentar aqui depois de rodar `npm run images`.
import type { GalleryItem } from "@/types/content";

const CAPTURA = "Captura de desenvolvimento · nov. 2026 (antes da 32M.1)";

export const gallery: GalleryItem[] = [
  { key: "galeria/vila-dia", title: "A vila de dia", caption: "A ilha inicial com casas, cais e um barco na baía.", stage: CAPTURA, kind: "captura" },
  { key: "galeria/vila-noite", title: "Noite na baía", caption: "Janelas acesas e o mar escuro em volta.", stage: CAPTURA, kind: "captura" },
  { key: "galeria/tempestade", title: "Tempestade", caption: "Chuva, neblina e os avisos de perigo.", stage: CAPTURA, kind: "captura" },
  { key: "galeria/kraken-ameaca", title: "O Kraken na baía", caption: "A ameaça chega à costa; o minimapa acende em vermelho.", stage: CAPTURA, kind: "captura" },
  { key: "galeria/ameaca-perto", title: "Perigo na vila", caption: "As pessoas correm para os abrigos.", stage: CAPTURA, kind: "captura" },
  { key: "galeria/mata", title: "A mata", caption: "Vegetação tropical em volta da vila.", stage: CAPTURA, kind: "captura" },
  { key: "galeria/mar-aberto", title: "Mar aberto", caption: "A ilha vista de longe, com o mar em volta.", stage: CAPTURA, kind: "captura" },
  { key: "galeria/entardecer", title: "Entardecer", caption: "A luz baixa do fim do dia.", stage: CAPTURA, kind: "captura" },
  { key: "galeria/hud-casa", title: "Interface", caption: "Uma casa selecionada e o painel de informações.", stage: CAPTURA, kind: "captura" },
  { key: "hero/vila", title: "O porto do menu", caption: "A vila do menu inicial, renderizada dos modelos do jogo.", stage: "Arte do menu inicial (32C)", kind: "render" },
  { key: "hero/gale", title: "A galé", caption: "A galé do menu inicial, renderizada do modelo do jogo.", stage: "Arte do menu inicial (32C)", kind: "render" },
  { key: "bestiario/kraken", title: "Kraken", caption: "Ilustração a tinta do Bestiário. Derivada de “Thal'Zuur”, Brian Trepanier (CC BY 4.0).", stage: "Bestiário do jogo", kind: "ilustracao" },
  { key: "bestiario/coral_colossus", title: "Colosso de coral", caption: "Ilustração a tinta do Bestiário.", stage: "Bestiário do jogo", kind: "ilustracao" },
  { key: "bestiario/trench_serpent", title: "Serpente da fossa", caption: "Ilustração a tinta do Bestiário.", stage: "Bestiário do jogo", kind: "ilustracao" },
];
