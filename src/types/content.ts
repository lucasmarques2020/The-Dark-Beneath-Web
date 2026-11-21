// Tipos do conteúdo do site. Todo conteúdo vem de src/content (dados extraídos do projeto do jogo, docs/CONTEUDO.md).

/** Situação de cada item em relação à versão para download e ao código mais recente. */
export type DevStatus = "disponivel" | "implementado" | "em-desenvolvimento" | "planejado";

export const STATUS_LABEL: Record<DevStatus, string> = {
  disponivel: "Na versão 32M.1",
  implementado: "Implementado, aguardando avaliação",
  "em-desenvolvimento": "Em desenvolvimento",
  planejado: "Planejado",
};

export const STATUS_HINT: Record<DevStatus, string> = {
  disponivel: "Presente na última versão preparada para o acesso antecipado.",
  implementado: "Já está no código mais recente, mas ainda não foi avaliado no jogo nem empacotado.",
  "em-desenvolvimento": "Em trabalho; pode mudar.",
  planejado: "Previsto no design, ainda não implementado.",
};

export interface ImageRef {
  /** Chave em public/images/manifest.json (ex.: "galeria/vila"). */
  key: string;
  alt: string;
}

export interface Resource {
  id: string;
  name: string;
  icon: string;
  origin: string;
  use: string;
  how: string;
  progression: string;
  status: DevStatus;
}

export type BuildingCategory = "Habitação" | "Armazenamento" | "Produção" | "Conhecimento" | "Defesa" | "Infraestrutura naval";

export interface Building {
  id: string;
  name: string;
  icon: string;
  category: BuildingCategory;
  role: string;
  levels: string;
  importance: string;
  status: DevStatus;
  note?: string;
  /** Captura do jogo (chave do manifesto), quando houver. */
  image?: string;
}

export interface Ship {
  id: string;
  name: string;
  icon: string;
  purpose: string;
  requirements: string;
  crew: string;
  evolution: string;
  use: string;
  difference: string;
  status: DevStatus;
  image?: string;
}

export type CreatureHabitat = "Mar aberto" | "Costa" | "Terra" | "Profundezas";

export interface Creature {
  id: string;
  name: string;
  habitat: CreatureHabitat;
  /** Quando aparece (tempestade, noite, a qualquer hora…). */
  when: string;
  /** Comportamento (texto do Bestiário do jogo). */
  behavior: string;
  /** Origem (lenda registrada no Bestiário do jogo). */
  lore: string;
  /** "revelada": ilustração e textos; "silhueta": só a silhueta e um registro incompleto. */
  knowledge: "revelada" | "silhueta";
  image?: string;
  credit?: string;
}

export interface DevlogEntry {
  slug: string;
  date: string;
  stage: string;
  title: string;
  summary: string;
  changes: string[];
  /** "publicada": está na versão para download; "desenvolvimento": só no código mais recente. */
  availability: "publicada" | "desenvolvimento" | "anterior";
  image?: ImageRef;
}

export interface GalleryItem {
  key: string;
  title: string;
  caption: string;
  stage: string;
  kind: "captura" | "ilustracao" | "render";
}

export interface FaqItem {
  q: string;
  a: string;
}
