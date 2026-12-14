// Clipes do jogo em movimento (WEB.1.1): gravados do código ATUAL no workspace isolado (Movie Maker da Godot, 30 qps,
// scripts/capture/), MP4 H.264 sem áudio. São do desenvolvimento, não da versão para download.
// 2026-12-14 (32M.51): regravados obra, coleta, habilidade, aprender, barcos e tempestade (workspace revisoes/ws-capturas,
// commit f3e4cbb). "nado" e "kraken" continuam os da 32M.4: na regravação quem nada aparecia como manchas claras sob a
// água e o ataque no mar aberto só como anéis (achados gráficos registrados no jogo).
// 2026-12-13 (32M.50): o clipe "evolucao" saiu da lista (mostrava a casa subindo de nível; desde a 32M.47 as casas não
// têm nível); em 2026-12-14 o vídeo, a capa e a cena do roteiro de captura foram apagados (pedido da pessoa).
import type { DevStatus } from "@/types/content";

export interface Clip {
  id: string;
  title: string;
  text: string;
  status: DevStatus;
  speed?: string;
  /** Etapa em que foi gravado, quando não é a de CLIP_STAGE. */
  stage?: string;
}

export const CLIP_STAGE = "Gravados do código atual · etapa 32M.51";

export const clips: Clip[] = [
  { id: "obra", title: "Construção", text: "Do canteiro ao andaime e à casa pronta: quem constrói trabalha na obra até ela ficar de pé.", status: "disponivel", speed: "tempo acelerado 1,3×" },
  { id: "coleta", title: "Coleta de recursos", text: "Madeira e pedra cortadas, carregadas nas costas e levadas até o armazém.", status: "disponivel", speed: "tempo acelerado 2×" },
  { id: "habilidade", title: "Habilidades sobem com a prática", text: "Coletando, cada pessoa ganha prática; ao subir de nível, aparece o ▲ sobre ela.", status: "disponivel" },
  { id: "kraken", title: "O Kraken", text: "Na tempestade, os braços emergem em volta de quem está no mar.", status: "disponivel", stage: "etapa 32M.4" },
  { id: "aprender", title: "Aprendendo uma habilidade", text: "No armazém, com o Tratado no acervo, alguém estuda e aprende Construção naval.", status: "disponivel", speed: "estudo encurtado para caber no clipe" },
  { id: "barcos", title: "Navegação", text: "Barco e galé saindo do cais para as outras ilhas.", status: "disponivel" },
  { id: "tempestade", title: "Tempestade", text: "Chuva, vento e relâmpagos: a luz muda e o mar fica mais perigoso.", status: "disponivel" },
  { id: "nado", title: "Nado", text: "Uma pessoa entra no mar pela ponta do cais: nadando, só a cabeça fica acima da água.", status: "disponivel", speed: "tempo acelerado 1,5×", stage: "etapa 32M.4" },
];
