// Clipes do jogo em movimento (WEB.1.1): gravados do código ATUAL no workspace isolado (Movie Maker da Godot, 30 qps,
// scripts/capture/), MP4 H.264 sem áudio. São do desenvolvimento (2c9a38e, etapa 32M.4), não da versão para download.
import type { DevStatus } from "@/types/content";

export interface Clip {
  id: string;
  title: string;
  text: string;
  status: DevStatus;
  speed?: string;
}

export const CLIP_STAGE = "Gravado do código atual · etapa 32M.4";

export const clips: Clip[] = [
  { id: "obra", title: "Construção", text: "Do canteiro ao andaime e à casa pronta: quem constrói trabalha na obra até ela ficar de pé.", status: "disponivel", speed: "tempo acelerado 1,3×" },
  { id: "coleta", title: "Coleta de recursos", text: "Madeira e pedra cortadas, carregadas nas costas e levadas até o armazém.", status: "disponivel", speed: "tempo acelerado 2×" },
  { id: "habilidade", title: "Habilidades sobem com a prática", text: "Coletando, cada pessoa ganha prática; ao subir de nível, aparece o ▲ sobre ela.", status: "disponivel" },
  { id: "kraken", title: "O Kraken", text: "Na tempestade, os braços emergem em volta de quem está no mar.", status: "disponivel" },
  { id: "evolucao", title: "Evolução de construções", text: "A casa sobe de nível dentro do andaime da reforma, com mais abrigo e capacidade.", status: "disponivel", speed: "tempo acelerado 2,5×" },
  { id: "aprender", title: "Aprendendo uma habilidade", text: "No armazém, com o Tratado no acervo, alguém estuda e aprende Construção naval.", status: "disponivel", speed: "estudo encurtado para caber no clipe" },
  { id: "barcos", title: "Navegação", text: "Barco e galé saindo do cais para as outras ilhas.", status: "disponivel" },
  { id: "tempestade", title: "Tempestade", text: "Chuva, vento e relâmpagos: a luz muda e o mar fica mais perigoso.", status: "disponivel" },
  { id: "nado", title: "Nado", text: "Uma pessoa entra no mar pela ponta do cais: nadando, só a cabeça fica acima da água.", status: "disponivel", speed: "tempo acelerado 1,5×" },
];
