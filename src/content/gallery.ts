// Galeria (WEB.1.1): capturas do código ATUAL, feitas no workspace isolado (scripts/capture/capturar_site.gd), mais
// a tela do menu inicial (HUB) e as ilustrações do Bestiário. As capturas são do desenvolvimento (refeitas na etapa
// 32M.51, 2026-12-14, workspace revisoes/ws-capturas), não da versão para download.
import type { GalleryItem } from "@/types/content";

const ATUAL = "Código atual · etapa 32M.51";

export const gallery: GalleryItem[] = [
  { key: "galeria/menu", title: "Menu inicial", caption: "O HUB: o porto na tempestade, o logo e o menu.", stage: ATUAL, kind: "captura" },
  { key: "galeria/vila", title: "A vila", caption: "Sede, casas, armazém, cais e o mar da baía.", stage: ATUAL, kind: "captura" },
  { key: "galeria/vila-hud", title: "A vila com a interface", caption: "A barra de cima nova (recursos com o ganho por hora, pessoas, o dia na coroa do centro, perigo e acessos) e o minimapa.", stage: ATUAL, kind: "captura" },
  { key: "galeria/vila-perto", title: "De perto", caption: "Casas e moradores trabalhando.", stage: ATUAL, kind: "captura" },
  { key: "galeria/vila-construcoes", title: "Construções", caption: "A vila vista do mar para a mata.", stage: ATUAL, kind: "captura" },
  { key: "galeria/biblioteca", title: "Biblioteca", caption: "A Biblioteca, onde ficam os Bestiários recuperados.", stage: ATUAL, kind: "captura" },
  { key: "galeria/sede", title: "Sede dos Sobreviventes", caption: "O coração da vila.", stage: ATUAL, kind: "captura" },
  { key: "galeria/forja", title: "Forja", caption: "Onde se fazem lança, arpão e arco.", stage: ATUAL, kind: "captura" },
  { key: "galeria/armazem", title: "Armazém", caption: "Para onde a coleta leva o que encontra.", stage: ATUAL, kind: "captura" },
  { key: "galeria/cais", title: "Cais", caption: "O cais no nível 3, avançando mar adentro.", stage: ATUAL, kind: "captura" },
  { key: "galeria/gale", title: "Galé", caption: "A galé saindo do cais.", stage: ATUAL, kind: "captura" },
  { key: "galeria/nau", title: "Nau", caption: "A grande embarcação de alto-mar.", stage: ATUAL, kind: "captura" },
  { key: "galeria/entardecer", title: "Entardecer", caption: "A luz baixa do fim do dia sobre a vila.", stage: ATUAL, kind: "captura" },
  { key: "galeria/noite", title: "Noite", caption: "Janelas acesas e o mar escuro em volta.", stage: ATUAL, kind: "captura" },
  { key: "galeria/tempestade", title: "Tempestade", caption: "Chuva e vento sobre a ilha.", stage: ATUAL, kind: "captura" },
  { key: "galeria/kraken-ataque", title: "O Kraken", caption: "Um braço se ergue na enseada, na tempestade.", stage: ATUAL, kind: "captura" },
  { key: "galeria/kraken-bracos", title: "Os braços", caption: "Os braços do Kraken cercam a enseada da vila.", stage: ATUAL, kind: "captura" },
  { key: "galeria/kraken-hud", title: "Ataque na tempestade", caption: "Com a interface: alerta e minimapa em vermelho.", stage: ATUAL, kind: "captura" },
  { key: "galeria/hud-pessoa", title: "Uma pessoa selecionada", caption: "Vida, energia, carga, tarefa e o que ela pode construir.", stage: ATUAL, kind: "captura" },
  { key: "galeria/hud-casa", title: "Uma casa selecionada", caption: "O painel da construção selecionada.", stage: ATUAL, kind: "captura" },
  { key: "bestiario/kraken", title: "Kraken (Bestiário)", caption: "Ilustração a tinta do Bestiário. Derivada de “Thal'Zuur”, Brian Trepanier (CC BY 4.0).", stage: "Bestiário do jogo", kind: "ilustracao" },
  { key: "bestiario/abyss_herald", title: "Arauto dos abismos (Bestiário)", caption: "Ilustração a tinta do Bestiário.", stage: "Bestiário do jogo", kind: "ilustracao" },
  { key: "bestiario/coral_colossus", title: "Colosso de coral (Bestiário)", caption: "Ilustração a tinta do Bestiário.", stage: "Bestiário do jogo", kind: "ilustracao" },
];
