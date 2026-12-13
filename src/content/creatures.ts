// Criaturas do Bestiário do jogo (scripts/bestiary.gd). Os textos de comportamento e origem são os do próprio jogo;
// o terceiro registro ("Ponto fraco") NUNCA é publicado. Nível de ameaça não é definido no jogo: não aparece.
// Ilustrações: assets/ui/bestiario (geradas dos modelos do jogo). As do Kraken derivam de Thal'Zuur
// (Brian Trepanier, CC BY 4.0); as do caranguejo gigante, do "Realistic Crab 3D Model" (Pigcraft, CC BY 4.0).

import type { Creature } from "@/types/content";

const KRAKEN_CREDIT = "Ilustração derivada de “Thal'Zuur – monster octopus”, de Brian Trepanier (CC BY 4.0).";

const CRAB_CREDIT = "Ilustração derivada de “Realistic Crab 3D Model”, de Pigcraft (CC BY 4.0).";

export const creatures: Creature[] = [
  {
    id: "kraken", name: "Kraken", habitat: "Mar aberto", when: "Tempestades; às vezes ronda na calmaria", knowledge: "revelada", image: "kraken", credit: KRAKEN_CREDIT,
    behavior: "Só a tempestade o acorda. Sobe até a costa e tateia a areia com os braços, à procura de calor. Nunca sai da água: quem se afasta da praia sobrevive.",
    lore: "Era um polvo comum até comer o que caiu do céu na noite em que o mar ferveu. Cresceu sem parar e esqueceu o caminho de volta ao escuro.",
  },
  {
    id: "trench_serpent", name: "Serpente da fossa", habitat: "Mar aberto", when: "A qualquer hora, longe da costa", knowledge: "revelada", image: "trench_serpent",
    behavior: "Longa como um cais, persegue barcos e nadadores sem cansar. Só o dorso rompe a água, em arcos: quando se vê o terceiro, ela já está perto.",
    lore: "Dizem que é a mesma serpente, em todas as fossas, e que se alonga cada vez que alguém a descreve a um estranho.",
  },
  {
    id: "coral_colossus", name: "Colosso de coral", habitat: "Terra", when: "Só na tempestade", knowledge: "revelada", image: "coral_colossus",
    behavior: "Só anda na tempestade. Os dois braços descem juntos, e a pancada racha também o que está ao lado. Não foge: é preciso derrubá-lo.",
    lore: "Um recife inteiro que aprendeu a andar. Quem olha de perto vê casas de pescador presas no coral do ombro.",
  },
  {
    id: "drowned_wraith", name: "Espectro afogado", habitat: "Terra", when: "À noite", knowledge: "revelada", image: "drowned_wraith",
    behavior: "Só aparece à noite e some ao clarear. Prefere as pessoas às paredes, e não para de andar enquanto houver alguém fora de casa.",
    lore: "Um afogado que não percebeu. Vem para casa, e toda casa serve.",
  },
  {
    id: "tide_widow", name: "Viúva das marés", habitat: "Costa", when: "Perto da água", knowledge: "revelada", image: "tide_widow",
    behavior: "Fica imóvel perto da água até alguém passar. Então corre mais que uma pessoa e golpeia sem parar, mas foge se ferida.",
    lore: "As mulheres da costa contam que ela ainda espera quem foi pescar, e que confunde qualquer passo com o dele.",
  },
  {
    id: "titan_crab", name: "Caranguejo titânico", habitat: "Terra", when: "Ataques à vila", knowledge: "revelada", image: "titan_crab",
    behavior: "Vai direto às muralhas e aos portões, como se soubesse o que protegem. Uma pinça levanta e cai devagar: dá tempo de sair de baixo.",
    lore: "Era um caranguejo das rochas, até subir na noite em que o mar ferveu. Agora as rochas crescem nele.",
  },
  {
    id: "deep_spawn", name: "Cria das profundezas", habitat: "Terra", when: "Tempestades que cobrem a lua", knowledge: "revelada", image: "deep_spawn",
    behavior: "Sai do mar quando a tempestade cobre a lua. Anda devagar, mas não desiste: derruba portas para chegar a quem se esconde. Volta à água quando o céu clareia.",
    lore: "São os afogados que o mar não quis devolver inteiros. Algo dorme numa cidade no fundo e sonha com eles; nas tempestades, o sonho os faz andar.",
  },
  {
    id: "abyssal", name: "Rondador abissal", habitat: "Mar aberto", when: "A qualquer hora, longe do raso", knowledge: "revelada", image: "abyssal",
    behavior: "Caça o que se move sobre a água: cascos e nadadores. Nunca sobe às águas rasas — onde a areia começa, ele desiste.",
    lore: "Os velhos marinheiros dizem que nasceram quando o mar engoliu a primeira cidade dos homens. Não são peixes: são o que restou dos afogados que esqueceram ter respirado ar.",
  },
  {
    id: "hull_swallower", name: "Engolidor de cascos", habitat: "Mar aberto", when: "Onde há embarcações", knowledge: "revelada", image: "hull_swallower",
    behavior: "Só quer madeira e o que flutua. Acende a isca, abre a boca e espera o casco chegar. A dentada é uma só, e leva tempo para a seguinte.",
    lore: "Os pescadores acham que a luz é um farol. É por isso que os restos de tantos barcos têm a proa voltada para ele.",
  },
  {
    id: "siren", name: "Sereia dos rochedos", habitat: "Costa", when: "À noite, nas pedras do mar", knowledge: "revelada", image: "siren",
    behavior: "Só canta à noite, deitada nas pedras do mar. Os homens que a escutam por tempo demais largam o que fazem e andam para a água.",
    lore: "Dizem que o canto não tem palavras, mas cada um ouve o próprio nome. Quem é chamado a tempo, às vezes, acorda.",
  },
  {
    id: "giant_crab", name: "Caranguejo gigante", habitat: "Costa", when: "A qualquer hora, atrás de comida", knowledge: "revelada", image: "giant_crab", credit: CRAB_CREDIT,
    behavior: "Sai da água a qualquer hora, atrás de comida. Ataca quem anda sozinho na praia, mas desiste fácil: ferido, volta correndo para o mar.",
    lore: "Não é cria do abismo. É um bicho das rochas que cresceu demais com o que as tempestades trazem do fundo — e ainda tem medo delas.",
  },
  {
    id: "abyss_herald", name: "Arauto dos abismos", habitat: "Terra", when: "Quando o perigo passa da metade; mais nas tempestades", knowledge: "revelada", image: "abyss_herald",
    behavior: "Pisa em terra só nas tempestades mais tardias. Ergue os dois braços devagar e tudo o que está em volta sente o golpe. Quando vai embora, leva a tempestade junto.",
    lore: "Não é ele que dorme no fundo. Ele é o que anuncia, e o anúncio é sempre o mesmo.",
  },
  { id: "fosse_leviathan", name: "Leviatã das fossas", habitat: "Profundezas", when: "Registro incompleto", knowledge: "silhueta", image: "fosse_leviathan", behavior: "", lore: "" },
  { id: "guardian", name: "Guardião das marés", habitat: "Mar aberto", when: "Registro incompleto", knowledge: "silhueta", image: "guardian", behavior: "", lore: "" },
];

export const featured = ["kraken", "abyss_herald", "trench_serpent", "coral_colossus", "drowned_wraith", "tide_widow"];
