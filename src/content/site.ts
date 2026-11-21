// Navegação e metadados das páginas. Usado pelo Vue (useSeo) e pela pré-renderização dos <head> (scripts/build).
// Para traduzir no futuro: este arquivo e os de src/content são os únicos com texto (docs/ARQUITETURA.md).

export const SITE_URL = "https://the-dark-beneath.netlify.app"; // trocar pelo domínio real antes de publicar
export const SITE_NAME = "The Dark Beneath";
export const OG_IMAGE = "/images/og-the-dark-beneath.jpg";

/** WhatsApp do desenvolvedor (botão do fim da candidatura em /acesso), com a mensagem pronta. */
export const WHATSAPP_URL = `https://wa.me/5588997731970?text=${encodeURIComponent("Eu te amo, lucas, vc é o melhor!")}`;

export const nav = [
  { to: "/", label: "O Jogo" },
  { to: "/historia", label: "História" },
  { to: "/gameplay", label: "Gameplay" },
  { to: "/bestiario", label: "Criaturas" },
  { to: "/galeria", label: "Galeria" },
  { to: "/diario", label: "Diário" },
];

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  /** Páginas privadas: fora do sitemap e com noindex (noindex não é segurança). */
  index: boolean;
}

export const pages: PageMeta[] = [
  { path: "/", title: "The Dark Beneath — O verdadeiro perigo está abaixo da superfície", description: "RTS de sobrevivência, exploração marítima e horror das profundezas. Construa uma vila, explore ilhas e sobreviva ao que habita o oceano. Projeto independente em desenvolvimento.", index: true },
  { path: "/historia", title: "História e universo — The Dark Beneath", description: "Náufragos num arquipélago perigoso, conhecimentos perdidos e o que dorme no fundo do mar.", index: true },
  { path: "/gameplay", title: "Gameplay — The Dark Beneath", description: "Recursos, construções, embarcações, conhecimentos, exploração e as fases de calmaria e tempestade.", index: true },
  { path: "/bestiario", title: "Bestiário — The Dark Beneath", description: "Registros das criaturas do mar e da costa: o Kraken, a Serpente da fossa, o Colosso de coral e outras.", index: true },
  { path: "/galeria", title: "Galeria — The Dark Beneath", description: "Capturas de desenvolvimento, ilustrações do Bestiário e arte do jogo.", index: true },
  { path: "/diario", title: "Diário de desenvolvimento — The Dark Beneath", description: "A evolução do The Dark Beneath, etapa por etapa.", index: true },
  { path: "/faq", title: "Perguntas frequentes — The Dark Beneath", description: "Acesso antecipado, instalação e plataformas.", index: true },
  { path: "/creditos", title: "Créditos — The Dark Beneath", description: "Autores e licenças dos materiais usados no site.", index: true },
  { path: "/privacidade", title: "Privacidade — The Dark Beneath", description: "Quais dados o acesso antecipado usa e onde eles ficam.", index: true },
  { path: "/acesso", title: "Acesso antecipado — The Dark Beneath", description: "Candidate-se à tripulação do acesso antecipado.", index: false },
];

export function metaFor(path: string): PageMeta {
  return pages.find((p) => p.path === path) ?? pages.find((p) => path.startsWith(p.path) && p.path !== "/") ?? pages[0]!;
}
