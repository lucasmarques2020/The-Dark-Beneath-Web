// Conteúdo do jogo, extraído do projeto Godot (catálogos e documentação) em 2026-11-21, HEAD 2c9a38e; atualizado em
// 2026-12-13 até a Etapa 32M.50 (74fdbb7: população 1/5 desde o começo, casas e armazém sem nível, cais alto com
// abrigo, Arauto que voa, barra de cima nova, entregar no armazém pelo clique).
// Fontes: ResourceStock.DISPLAY_NAMES, BuildingLevels.CATALOG, cenas das construções (display_name), Dock (níveis
// e requisitos), Unit.SKILL_NAMES, SageBooks.CATALOG, Manuscript (raridades), GameController (partida e perigo),
// StormController, CreatureSpawner (modos do Kraken), GDD (visão). Sem valores de balanceamento detalhados: os números
// que aparecem estão marcados com a versão a que se referem (docs/CONTEUDO.md, "Atualização").

import type { Building, Resource, Ship } from "@/types/content";

export const DATA_VERSION = "código 74fdbb7 (Etapa 32M.50)";

export const pitch = {
  title: "The Dark Beneath",
  tagline: "O verdadeiro perigo está abaixo da superfície.",
  description:
    "Construa uma civilização. Explore ilhas desconhecidas. Descubra segredos perdidos. Sobreviva ao que habita as profundezas.",
  genre: "Estratégia em tempo real de sobrevivência, exploração marítima e horror das profundezas.",
  stage: "Projeto independente em desenvolvimento · acesso antecipado privado",
};

/** Pilares do design (GDD §3), escritos para o público. */
export const pillars = [
  { title: "Estratégia legível", text: "Selecione, entenda o estado, decida e execute. Controles familiares de RTS, sem esconder o que importa." },
  { title: "Sobrevivência sem moedas", text: "Recursos físicos que precisam ser coletados, carregados e guardados. Produção e defesa, não comércio." },
  { title: "Pessoas que importam", text: "Cada habitante aprende com a prática e com os livros. Perder um especialista pesa." },
  { title: "Exploração com consequência", text: "Ilhas, naufrágios, manuscritos e criaturas desconhecidas. O mar cobra o preço de quem se afasta." },
  { title: "Ameaças dinâmicas", text: "Encontros no mar, criaturas que sobem à terra, tempestades que mudam tudo." },
  { title: "Dia e noite com peso", text: "A luz muda o que se vê, o que caça e onde é seguro estar." },
];

/** O ciclo de jogo, em ordem (conferido nas regras do código). */
export const loop = [
  { title: "Estabelecer uma vila", text: "A partida começa numa ilha com um punhado de náufragos e a Sede dos Sobreviventes." },
  { title: "Coletar recursos", text: "Madeira, pedra, ferro e comida são recolhidos e levados a um local de armazenamento." },
  { title: "Construir", text: "Casas, armazéns, forja, plantações, cais, torres, muralhas e portões, cada um com sua obra." },
  { title: "Evoluir a população", text: "A Sede recruta novos moradores com comida; cada casa aumenta o limite da vila (5 no início, até 100); várias construções sobem de nível." },
  { title: "Aprender conhecimentos", text: "Habilidades melhoram com a prática; livros de sábio ensinam habilidades novas." },
  { title: "Construir embarcações", text: "Do barco à galé e à nau, conforme o nível do cais e o que a vila sabe." },
  { title: "Explorar novas ilhas", text: "Mundos gerados por semente: outras ilhas, outros perigos, outros achados." },
  { title: "Encontrar descobertas", text: "Manuscritos, Bestiários e livros esquecidos esperam em ilhas distantes." },
  { title: "Defender a civilização", text: "Torres, muralhas, portões e armas da forja contra o que sai do mar." },
  { title: "Sobreviver ao oceano", text: "O perigo cresce com o tempo. Tempestades acordam o que deveria dormir." },
];

/** Objetivos que existem hoje (sem inventar vitória ou campanha). */
export const objectives = {
  now:
    "Hoje a partida é uma sobrevivência com tempo marcado: seis dias e seis noites. O perigo cresce do nível 1 ao 5 ao longo dela. Chegar ao fim com alguém vivo é sobreviver; a partida termina antes se não restar ninguém.",
  planned:
    "O design prevê uma campanha com expedições e um legado entre campanhas em que só o conhecimento registrado permanece. Isso ainda não está implementado.",
};

export const resources: Resource[] = [
  {
    id: "wood", name: "Madeira", icon: "wood-pile", origin: "Árvores das ilhas (as que dão para cortar se destacam na mata).",
    use: "Quase toda construção, as evoluções e as embarcações.", how: "Pessoas cortam e carregam até um armazém ou depósito.",
    progression: "O recurso de base: sem madeira não há vila nem barco.", status: "disponivel",
  },
  {
    id: "stone", name: "Pedra", icon: "stone-pile", origin: "Fontes de pedra espalhadas pelas ilhas.",
    use: "Construções mais resistentes, muralhas e níveis mais altos.", how: "Extraída por quem coleta e levada ao armazenamento.",
    progression: "Marca a passagem do abrigo improvisado para uma vila de verdade.", status: "disponivel",
  },
  {
    id: "iron", name: "Ferro", icon: "metal-bar", origin: "Veios de minério de ferro, mais raros.",
    use: "Armas da forja, evoluções avançadas e as embarcações maiores.", how: "Minerado e carregado como os outros recursos.",
    progression: "Recurso de fim de progressão: decide quando a vila se arma e quando constrói a nau.", status: "disponivel",
  },
  {
    id: "food", name: "Comida", icon: "berries-bowl", origin: "Arbustos de frutos, plantações, a caça da fauna das ilhas e a pesca (na margem e de barco).",
    use: "Gerar novos moradores nas casas.", how: "Colhida, plantada, caçada ou pescada; guardada no estoque.",
    progression: "Controla o crescimento da população.", status: "disponivel",
  },
  {
    id: "people", name: "População", icon: "meeple-group", origin: "Os náufragos do início e os moradores recrutados na Sede.",
    use: "Toda a mão de obra: coleta, obra, navegação, combate.", how: "A Sede recruta com comida, até o limite: 5 desde o começo, mais 5 por casa, até 100 (o contador mostra, por exemplo, 1/5).",
    progression: "Cada pessoa acumula prática e aprende; perder alguém experiente custa caro.", status: "disponivel",
  },
  {
    id: "storage", name: "Armazenamento", icon: "warehouse", origin: "Armazéns e depósitos da vila.",
    use: "Guardar recursos sem estragar e servir de ponto de entrega.", how: "Construir e posicionar perto do trabalho.",
    progression: "Distância custa tempo: onde se guarda muda o ritmo da vila.", status: "disponivel",
  },
  {
    id: "knowledge", name: "Conhecimento", icon: "scroll-unfurled", origin: "Manuscritos, Bestiários e livros de sábio encontrados no mundo.",
    use: "Ensinar habilidades novas e registrar o que se sabe sobre as criaturas.", how: "Recuperado em ilhas e levado à vila.",
    progression: "Abre a Construção naval, o Combate e o Bestiário.", status: "disponivel",
  },
];

export const buildings: Building[] = [
  { id: "hq", image: "galeria/sede", name: "Sede dos Sobreviventes", icon: "sede", category: "Habitação", role: "Coração da vila: abriga e recruta.", levels: "3 níveis (básico, reforçado, avançado)", importance: "Sem ela não há recrutamento; ao evoluir, recruta mais depressa e abriga mais gente.", status: "disponivel" },
  { id: "house", image: "galeria/vila-perto", name: "Casa", icon: "family-house", category: "Habitação", role: "Aumenta o limite da população e abriga os moradores.", levels: "Já nasce no nível máximo", importance: "Cada casa soma 5 ao limite de pessoas (5 no início, até 100).", status: "disponivel" },
  { id: "warehouse", image: "galeria/armazem", name: "Armazém", icon: "warehouse", category: "Armazenamento", role: "Guarda recursos sem estragar e recebe as entregas.", levels: "Já nasce no nível máximo", importance: "Encurta o caminho entre a coleta e o estoque; com a estrutura e o abrigo do nível 3 desde o início.", status: "disponivel" },
  { id: "farm", name: "Plantação", icon: "plantacao", category: "Produção", role: "Campo que dá comida a quem o cultiva.", levels: "3 níveis", importance: "Comida previsível, sem depender da mata.", status: "disponivel", note: "Colheita rápida; quem constrói a plantação já começa a colher." },
  { id: "forge", image: "galeria/forja", name: "Forja", icon: "anvil", category: "Produção", role: "Pesquisa a tecnologia das armas: lança, arpão e arco (a arma de cada pessoa se troca nos comandos dela).", levels: "3 níveis", importance: "O nível da Forja limita até onde cada arma pode melhorar.", status: "disponivel" },
  { id: "library", image: "galeria/biblioteca", name: "Biblioteca", icon: "biblioteca", category: "Conhecimento", role: "Guarda os Bestiários recuperados; o acervo é da vila, não do prédio.", levels: "Nível único", importance: "Transforma o que foi encontrado em conhecimento registrado.", status: "disponivel", note: "Evolução em três níveis planejada." },
  { id: "dock", image: "galeria/cais", name: "Cais", icon: "wooden-pier", category: "Infraestrutura naval", role: "Constrói e lança as embarcações.", levels: "3 níveis (o cais cresce mar adentro)", importance: "O nível 2 libera a galé; o nível 3, a nau.", status: "disponivel", note: "No nível 3, o cais fica bem mais alto sobre a água e a torre dele abriga 6 pessoas nos ataques." },
  { id: "tower", name: "Torre de vigia", icon: "watchtower", category: "Defesa", role: "Ataca sozinha o que chega perto; quem está dentro também luta.", levels: "3 níveis", importance: "Defesa da costa e abrigo; cada nível amplia alcance e visão.", status: "disponivel", note: "Também mira os tentáculos expostos do Kraken." },
  { id: "wall", name: "Muralha", icon: "stone-wall", category: "Defesa", role: "Barra as criaturas de terra.", levels: "3 níveis", importance: "Dá forma à defesa; qualquer trecho pode virar portão.", status: "disponivel" },
  { id: "gate", name: "Portão", icon: "gate", category: "Defesa", role: "Deixa as pessoas passarem e barra as criaturas.", levels: "3 níveis", importance: "As criaturas de terra atacam o portão para entrar.", status: "disponivel" },
];

export const ships: Ship[] = [
  {
    id: "boat", image: "galeria/cais", name: "Barco", icon: "fishing-boat", purpose: "Primeira embarcação: travessias curtas e as primeiras expedições.",
    requirements: "Cais pronto.", crew: "Pequena (4 pessoas na versão atual).", evolution: "Sobe de nível com o cais: casco mais forte, mais rápido, arpões mais longos.",
    use: "Levar pessoas a outras ilhas; a tripulação lança arpões.", difference: "A menor e mais ágil. Passa onde as outras não passam.", status: "disponivel",
  },
  {
    id: "galley", image: "galeria/gale", name: "Galé", icon: "galleon", purpose: "Expedições mais longas e mais gente a bordo.",
    requirements: "Cais no nível 2.", crew: "Média (8 pessoas na versão atual).", evolution: "Também evolui com o cais.",
    use: "Exploração e combate no mar com mais arpões.", difference: "Mais resistente que o barco, mais lenta.", status: "disponivel",
  },
  {
    id: "ship", image: "galeria/nau", name: "Nau", icon: "nau", purpose: "A grande embarcação de alto-mar.",
    requirements: "Cais no nível 3 e alguém que saiba Construção naval.", crew: "Grande (14 pessoas na versão atual).", evolution: "Casco robusto; precisa de água funda para ser lançada.",
    use: "Expedições pesadas e enfrentamento das ameaças do alto-mar.", difference: "A maior e mais robusta; depende de um conhecimento achado na exploração.", status: "disponivel",
  },
];

export const skills = {
  basic: ["Coleta", "Construção", "Navegação", "Natação"],
  learned: ["Combate", "Construção naval"],
  text: "Toda pessoa começa com as habilidades básicas e melhora com a prática, do nível básico ao avançado. Habilidades novas só vêm dos livros.",
};

export const knowledge = [
  { title: "Manuscritos", text: "Páginas espalhadas pelas ilhas, comuns, raras ou lendárias. Falam das criaturas e completam o Bestiário aos poucos.", icon: "scroll-unfurled" },
  { title: "Bestiários", text: "Os achados raros e lendários. Recuperados e levados à Biblioteca, entram no acervo da vila.", icon: "spell-book" },
  { title: "Livros de sábio", text: "Ensinam uma habilidade nova (Combate, Construção naval) ou aceleram uma que já existe. Estudados no armazém.", icon: "book-cover" },
  { title: "Construção naval", text: "Só vem do «Tratado de Construção Naval», encontrado durante a exploração. Sem ele, não há nau.", icon: "nau" },
  { title: "Guardiões", text: "Algumas ilhas têm algo escrito que outro algo vigia. Chegar ao manuscrito exige passar pelo guardião.", icon: "kraken-tentacle" },
];

export const exploration = [
  { title: "Mundos por semente", text: "Cada partida gera um arquipélago a partir de uma semente: posições, ilhas e achados mudam de mundo para mundo.", status: "disponivel" as const },
  { title: "Ilhas diferentes", text: "A ilha inicial e ilhas com relevo, praias, falésias e mata tropical, além de ilhotas.", status: "disponivel" as const },
  { title: "Névoa de guerra", text: "O que ninguém viu continua escondido. Explorar revela a costa, os recursos e as ameaças.", status: "disponivel" as const },
  { title: "Descobertas", text: "Manuscritos, Bestiários e livros de sábio em ilhas distantes, alguns guardados.", status: "disponivel" as const },
  { title: "Naufrágios", text: "Cascos abandonados nas praias e nos recifes; perto de algumas descobertas, os restos de uma embarcação antiga.", status: "disponivel" as const },
  { title: "Perigos do mar", text: "Recifes, correntes perigosas, redemoinhos, zonas mais fundas e o que nada nelas.", status: "disponivel" as const },
  { title: "Natação", text: "Quem cai na água nada; longe da costa, o mar aberto é outro mundo.", status: "disponivel" as const },
  { title: "Pesca", text: "Perto da água, as pessoas pescam com vara e levam os peixes ao armazém; o barco sai para pescar no mar, volta e a tripulação descarrega, em ciclo.", status: "disponivel" as const },
  { title: "O Arauto dos abismos", text: "Quando o perigo passa da metade, um gigante pode subir à terra: prefere derrubar construções, ruge de tempos em tempos fazendo tudo tremer e, às vezes, salta sobre as pessoas, abrindo uma cratera onde cai.", status: "disponivel" as const },
  { title: "Ciclones", text: "Nas tempestades fortes, um ciclone pode cruzar a ilha: arranca árvores, pessoas e construções, abre redemoinhos no mar e deixa o chão rachado.", status: "disponivel" as const },
  { title: "O Kraken nas travessias", text: "O Kraken caça longe das ilhas: quem atravessa o mar, ou se mete em briga com outro monstro, pode chamar a atenção dele.", status: "disponivel" as const },
  { title: "Minimapa", text: "Mapa com três leituras da névoa e as ameaças conhecidas. Uma falha de atualização está em investigação.", status: "em-desenvolvimento" as const },
];

export const phases = {
  calm: {
    title: "Calmaria",
    points: [
      "Tempo para coletar, construir e explorar.",
      "No mar aberto, criaturas surgem longe da vila; uma ou outra sobe à praia atrás de comida.",
      "O Kraken pode aparecer numa ronda, ou passar só como uma sombra.",
    ],
  },
  storm: {
    title: "Tempestade",
    points: [
      "Neblina, chuva, relâmpagos e barcos mais lentos.",
      "Criaturas surgem mais rápido e em maior número.",
      "O Kraken acorda agressivo perto de quem está no mar; outras criaturas só andam na tempestade.",
    ],
  },
  cycle: [
    { title: "Dia e noite", text: "Seis dias e seis noites por partida. À noite, mais criaturas e algumas que só saem no escuro." },
    { title: "Perigo de 1 a 5", text: "Cresce com o tempo: tempestades mais seguidas e mais longas, ameaças mais prováveis." },
    { title: "Modo de jogo", text: "Hoje existe um modo: a partida de sobrevivência, com mundo por semente, salvar e continuar." },
  ],
};
