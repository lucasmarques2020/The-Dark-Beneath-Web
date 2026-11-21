<script setup lang="ts">
import { RouterLink } from "vue-router";
import HubHero from "@/components/game/HubHero.vue";
import GameplayClips from "@/components/game/GameplayClips.vue";
import LoopTimeline from "@/components/game/LoopTimeline.vue";
import ResourceExplorer from "@/components/game/ResourceExplorer.vue";
import BuildingGallery from "@/components/game/BuildingGallery.vue";
import KrakenFeature from "@/components/game/KrakenFeature.vue";
import PhaseContrast from "@/components/game/PhaseContrast.vue";
import CreaturePlate from "@/components/game/CreaturePlate.vue";
import DevlogCard from "@/components/game/DevlogCard.vue";
import AppButton from "@/components/ui/AppButton.vue";
import SectionHeading from "@/components/ui/SectionHeading.vue";
import SiteImage from "@/components/ui/SiteImage.vue";
import StatusBadge from "@/components/ui/StatusBadge.vue";
import GameIcon from "@/components/ui/GameIcon.vue";
import { exploration, knowledge, objectives, pillars, pitch } from "@/content/game";
import { creatures, featured } from "@/content/creatures";
import entries from "@/content/devlog/entries.json";
import type { DevlogEntry } from "@/types/content";
import { faq } from "@/content/faq";

const highlight = featured.slice(1, 4).map((id) => creatures.find((c) => c.id === id)!).filter(Boolean);
const latest = (entries as DevlogEntry[]).slice(0, 3);
</script>

<template>
  <div>
    <section class="hero" aria-labelledby="titulo-jogo">
      <HubHero />
      <div class="container hero__conteudo">
        <h1 id="titulo-jogo" class="hero__titulo">
          <img class="hero__logo" src="/images/marca/logo-640.webp" srcset="/images/marca/logo-320.webp 320w, /images/marca/logo-640.webp 640w, /images/marca/logo-848.webp 848w" sizes="(max-width: 700px) 70vw, 26rem" width="640" height="549" alt="The Dark Beneath" fetchpriority="high" />
        </h1>
        <p class="hero__selo">{{ pitch.stage }}</p>
        <p class="hero__frase">“{{ pitch.tagline }}”</p>
        <p class="hero__descricao">{{ pitch.description }}</p>
        <div class="hero__acoes">
          <AppButton to="/gameplay">Conhecer o jogo</AppButton>
          <AppButton to="/acesso" variant="secundario">Solicitar acesso antecipado</AppButton>
        </div>
        <p class="hero__nota">Ao fundo, o vídeo do menu inicial do jogo. Ainda não há trailer publicado.</p>
      </div>
      <a href="#jogo" class="hero__rolar" aria-label="Descer para a apresentação">
        <span aria-hidden="true" />
      </a>
    </section>

    <section id="jogo" class="section">
      <div class="container">
        <SectionHeading eyebrow="O jogo" title="Náufragos, um arquipélago e o que vive embaixo dele">
          {{ pitch.genre }} Você lidera uma comunidade de sobreviventes: coleta, constrói, aprende, lança embarcações e
          decide até onde vale a pena se afastar da praia.
        </SectionHeading>
        <div class="grid grid--3 pilares">
          <article v-for="p in pillars" :key="p.title" v-reveal class="pilar">
            <h3>{{ p.title }}</h3>
            <p class="muted">{{ p.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="section section--movimento">
      <div class="container">
        <SectionHeading eyebrow="Do próprio jogo" title="O jogo em movimento">
          Construir, coletar, aprender, nadar, navegar e enfrentar a tempestade — trechos gravados no jogo, sem montagem.
        </SectionHeading>
        <GameplayClips :limit="6" />
        <div class="centro"><AppButton to="/galeria#clipes" variant="secundario">Todos os clipes e imagens</AppButton></div>
      </div>
    </section>

    <section class="section historia-teaser">
      <div class="historia-teaser__fundo" aria-hidden="true"><SiteImage id="galeria/noite" alt="" /></div>
      <div class="container historia-teaser__conteudo" v-reveal>
        <p class="eyebrow">Universo</p>
        <h2>“Algo foi escrito nestas ilhas antes de nós, e algo foi deixado para vigiar.”</h2>
        <p class="lead">Os registros do Bestiário falam de uma noite em que o mar ferveu, de uma cidade engolida e de algo que dorme no fundo. O resto, os náufragos precisam descobrir.</p>
        <AppButton to="/historia" variant="secundario">Ler a história</AppButton>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <SectionHeading eyebrow="Gameplay" title="O que você faz numa partida">
          Estratégia em tempo real, sobrevivência, gerenciamento e exploração marítima, nesta ordem — e depois tudo ao mesmo tempo.
        </SectionHeading>
        <LoopTimeline />
        <div class="objetivos" v-reveal>
          <div>
            <h3>Hoje</h3>
            <p>{{ objectives.now }}</p>
            <StatusBadge status="disponivel" />
          </div>
          <div>
            <h3>No horizonte</h3>
            <p>{{ objectives.planned }}</p>
            <StatusBadge status="planejado" />
          </div>
        </div>
      </div>
    </section>

    <section class="section section--escura">
      <div class="container">
        <SectionHeading eyebrow="Economia" title="Recursos que precisam ser carregados">
          Nada de moedas: cada recurso existe no mundo, é coletado por alguém e levado até onde será usado.
        </SectionHeading>
        <ResourceExplorer />
      </div>
    </section>

    <section class="section">
      <div class="container">
        <SectionHeading eyebrow="A vila" title="Construções">
          Cada construção tem obra, níveis e uma função clara. Os modelos atuais são os do jogo; novas versões profissionais
          da Casa e do Armazém ainda aguardam aprovação.
        </SectionHeading>
        <BuildingGallery />
      </div>
    </section>

    <section class="section section--mar">
      <div class="container">
        <SectionHeading eyebrow="Exploração marítima" title="Além da praia">
          Cada mundo nasce de uma semente. As outras ilhas guardam recursos, livros esquecidos e o que os vigia.
        </SectionHeading>
        <ul class="exploracao">
          <li v-for="item in exploration" :key="item.title" v-reveal>
            <h3>{{ item.title }}</h3>
            <p class="muted">{{ item.text }}</p>
            <StatusBadge :status="item.status" />
          </li>
        </ul>
        <div class="centro"><AppButton to="/gameplay#embarcacoes" variant="secundario">Ver as embarcações</AppButton></div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <SectionHeading eyebrow="Conhecimento" title="O que se perdeu precisa ser encontrado">
          Habilidades melhoram com a prática. O que é novo de verdade só vem dos livros — e os livros estão longe.
        </SectionHeading>
        <div class="grid grid--3">
          <article v-for="k in knowledge" :key="k.title" v-reveal class="saber">
            <GameIcon :name="k.icon" size="2.2rem" class="saber__icone" />
            <h3>{{ k.title }}</h3>
            <p class="muted">{{ k.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="section section--abismo">
      <div class="container"><KrakenFeature /></div>
    </section>

    <section class="section">
      <div class="container">
        <SectionHeading eyebrow="Bestiário" title="Registros das profundezas">
          Algumas criaturas já foram descritas. Outras são só uma silhueta numa página em branco.
        </SectionHeading>
        <div class="grid grid--3">
          <CreaturePlate v-for="c in highlight" :key="c.id" :creature="c" compact />
        </div>
        <div class="centro"><AppButton to="/bestiario" variant="secundario">Abrir o Bestiário completo</AppButton></div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <SectionHeading eyebrow="Fases" title="Calmaria e tempestade">
          A partida alterna o tempo de construir com o tempo de sobreviver. O oceano muda — e as decisões também.
        </SectionHeading>
        <PhaseContrast />
      </div>
    </section>

    <section class="section">
      <div class="container">
        <SectionHeading eyebrow="Diário de desenvolvimento" title="Últimas notícias" />
        <div class="grid grid--3"><DevlogCard v-for="e in latest" :key="e.slug" :entry="e" /></div>
        <div class="centro"><AppButton to="/diario" variant="secundario">Todo o diário</AppButton></div>
      </div>
    </section>

    <section class="section section--convite">
      <div class="container convite" v-reveal>
        <p class="eyebrow">Acesso antecipado privado</p>
        <h2>Uma travessia para poucos, por enquanto</h2>
        <p class="lead">O jogo está em desenvolvimento e é testado por um grupo de amigos convidados. Gratuito, sem compra, sem cadastro público: preencha a candidatura à tripulação e fale com o desenvolvedor, que manda o link para quem embarca.</p>
        <div class="hero__acoes">
          <AppButton to="/acesso">Solicitar acesso</AppButton>
          <AppButton to="/faq" variant="secundario">Como funciona</AppButton>
        </div>
        <ul class="faq-curta">
          <li v-for="item in faq.slice(0, 3)" :key="item.q"><strong>{{ item.q }}</strong> {{ item.a }}</li>
        </ul>
        <p class="muted"><RouterLink to="/faq">Mais perguntas</RouterLink></p>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.hero { position: relative; min-block-size: 100svh; display: grid; align-items: center; overflow: hidden; }
.hero__conteudo { position: relative; padding-top: var(--cabecalho); text-align: center; max-inline-size: 60rem; }
.hero__logo { inline-size: min(26rem, 72vw); block-size: auto; margin-inline: auto; filter: drop-shadow(0 10px 40px rgb(0 0 0 / 0.85)) drop-shadow(0 0 30px rgb(76 199 189 / 0.18)); }
.hero__selo { display: inline-block; margin-top: var(--e-3); font-family: var(--f-titulo); font-size: var(--t-xs); letter-spacing: 0.24em; text-transform: uppercase; color: var(--c-ouro); border: 1px solid var(--c-linha-forte); padding: 0.4em 1em; background: rgb(8 15 19 / 0.5); }
.hero__titulo { margin: 0; line-height: 0; }
.hero__frase { font-family: var(--f-manuscrito); font-style: italic; font-size: var(--t-xl); color: var(--c-ouro-claro); }
.hero__descricao { font-size: var(--t-lg); max-inline-size: 38rem; margin-inline: auto; color: var(--c-marfim); text-shadow: 0 2px 12px rgb(0 0 0 / 0.9); }
.hero__acoes { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--e-4); margin: var(--e-6) 0 var(--e-4); }
.hero__nota { font-size: var(--t-xs); color: var(--c-texto-suave); opacity: 0.8; }
.hero__rolar { position: absolute; bottom: var(--e-5); left: 50%; translate: -50% 0; inline-size: 1.6rem; block-size: 2.6rem; border: 1px solid var(--c-linha-forte); border-radius: 1rem;
  span { position: absolute; left: 50%; top: 0.5rem; inline-size: 2px; block-size: 0.5rem; background: var(--c-ouro); translate: -50% 0; animation: rolar 2.2s ease-in-out infinite; }
}
@keyframes rolar { 0% { opacity: 0; transform: translateY(0); } 40% { opacity: 1; } 100% { opacity: 0; transform: translateY(0.9rem); } }
.pilares .pilar { padding: var(--e-5) 0; border-top: 1px solid var(--c-linha); h3 { font-size: 1.1rem; } p { margin: 0; } }
.historia-teaser { overflow: hidden; }
.historia-teaser__fundo { position: absolute; inset: 0; opacity: 0.3; :deep(img) { block-size: 100%; } &::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, var(--c-abismo) 15%, rgb(8 15 19 / 0.55)); } }
.historia-teaser__conteudo { position: relative; max-inline-size: 46rem; margin-inline-start: max(1.25rem, calc((100% - var(--largura)) / 2));
  h2 { font-family: var(--f-manuscrito); font-style: italic; letter-spacing: 0; font-size: var(--t-2xl); } }
.objetivos { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr)); gap: var(--e-6); margin-top: var(--e-7); padding: var(--e-6); border: 1px solid var(--c-linha); background: rgb(16 35 44 / 0.35);
  h3 { font-size: 1.05rem; } }
.section--movimento { background: linear-gradient(180deg, var(--c-abismo), #0b171d 40%, var(--c-abismo)); border-block: 1px solid var(--c-linha); }
.section--escura { background: linear-gradient(180deg, var(--c-abismo), #0b171d 30%, var(--c-abismo)); }
.section--mar { background: radial-gradient(ellipse 70% 60% at 30% 20%, rgb(36 67 74 / 0.35), transparent 70%); }
.section--abismo { background: radial-gradient(ellipse 60% 70% at 25% 50%, rgb(16 35 44 / 0.9), var(--c-abismo) 70%); border-block: 1px solid var(--c-linha); }
.exploracao { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--e-5) var(--e-6); grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  li { border-top: 1px solid var(--c-linha); padding-top: var(--e-4); display: flex; flex-direction: column; gap: var(--e-2); }
  h3 { font-size: 1.05rem; margin: 0; } p { margin: 0; font-size: var(--t-sm); } :deep(.status) { align-self: flex-start; margin-top: auto; } }
.saber { padding: var(--e-5); border: 1px solid var(--c-linha); h3 { font-size: 1.1rem; } p { margin: 0; font-size: var(--t-sm); } }
.saber__icone { color: var(--c-ouro); margin-bottom: var(--e-3); }
.centro { display: flex; justify-content: center; margin-top: var(--e-6); }
.section--convite { background: radial-gradient(ellipse 60% 80% at 50% 100%, rgb(185 154 100 / 0.12), transparent 70%); border-top: 1px solid var(--c-linha); }
.convite { text-align: center; max-inline-size: 48rem; .lead { margin-inline: auto; } }
.faq-curta { list-style: none; padding: 0; text-align: left; display: grid; gap: var(--e-3); margin-top: var(--e-6); font-size: var(--t-sm); color: var(--c-texto-suave); strong { display: block; color: var(--c-pergaminho); } }
</style>
