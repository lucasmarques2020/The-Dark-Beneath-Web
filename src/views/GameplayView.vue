<script setup lang="ts">
import PageIntro from "@/components/layout/PageIntro.vue";
import SectionHeading from "@/components/ui/SectionHeading.vue";
import LoopTimeline from "@/components/game/LoopTimeline.vue";
import ResourceExplorer from "@/components/game/ResourceExplorer.vue";
import BuildingGallery from "@/components/game/BuildingGallery.vue";
import ShipCards from "@/components/game/ShipCards.vue";
import PhaseContrast from "@/components/game/PhaseContrast.vue";
import StatusBadge from "@/components/ui/StatusBadge.vue";
import GameIcon from "@/components/ui/GameIcon.vue";
import { exploration, knowledge, objectives, phases, skills } from "@/content/game";
</script>

<template>
  <div>
    <PageIntro eyebrow="Gameplay" title="Construir, aprender, navegar, sobreviver" image="galeria/vila-dia">
      Estratégia em tempo real com controles familiares, sobrevivência com recursos físicos e exploração marítima com consequências.
    </PageIntro>

    <section class="section">
      <div class="container">
        <SectionHeading eyebrow="Ciclo" title="Uma partida, passo a passo" />
        <LoopTimeline />
      </div>
    </section>

    <section class="section section--tight">
      <div class="container grid grid--2">
        <div class="objetivo"><h2>Objetivo hoje</h2><p>{{ objectives.now }}</p><StatusBadge status="disponivel" /></div>
        <div class="objetivo"><h2>Objetivo planejado</h2><p>{{ objectives.planned }}</p><StatusBadge status="planejado" /></div>
      </div>
    </section>

    <section id="recursos" class="section">
      <div class="container">
        <SectionHeading eyebrow="Economia" title="Recursos" />
        <ResourceExplorer />
      </div>
    </section>

    <section id="construcoes" class="section">
      <div class="container">
        <SectionHeading eyebrow="A vila" title="Construções e níveis">
          A maioria das construções tem três níveis: básico, reforçado e avançado. Cada nível muda a estrutura e o que ela oferece.
        </SectionHeading>
        <BuildingGallery />
      </div>
    </section>

    <section id="pessoas" class="section">
      <div class="container">
        <SectionHeading eyebrow="Pessoas" title="Habilidades e conhecimentos">{{ skills.text }}</SectionHeading>
        <div class="habilidades">
          <div><h3>Básicas (melhoram com a prática)</h3><ul><li v-for="s in skills.basic" :key="s">{{ s }}</li></ul></div>
          <div><h3>Aprendidas em livros</h3><ul><li v-for="s in skills.learned" :key="s">{{ s }}</li></ul></div>
        </div>
        <div class="grid grid--3 saberes">
          <article v-for="k in knowledge" :key="k.title" class="saber">
            <GameIcon :name="k.icon" size="2rem" class="saber__icone" />
            <h3>{{ k.title }}</h3>
            <p class="muted">{{ k.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <section id="embarcacoes" class="section">
      <div class="container">
        <SectionHeading eyebrow="Mar" title="Embarcações">
          A Construção naval é um conhecimento encontrado durante a exploração: sem o Tratado, não há nau.
        </SectionHeading>
        <ShipCards />
      </div>
    </section>

    <section id="exploracao" class="section">
      <div class="container">
        <SectionHeading eyebrow="Exploração" title="O arquipélago" />
        <ul class="exploracao">
          <li v-for="item in exploration" :key="item.title"><h3>{{ item.title }}</h3><p class="muted">{{ item.text }}</p><StatusBadge :status="item.status" /></li>
        </ul>
      </div>
    </section>

    <section id="fases" class="section">
      <div class="container">
        <SectionHeading eyebrow="Fases e modos" title="O tempo da partida">
          As fases mudam durante a partida; o modo de jogo é a forma da partida. Hoje há um modo e várias fases.
        </SectionHeading>
        <PhaseContrast />
        <div class="grid grid--3 ciclo">
          <article v-for="c in phases.cycle" :key="c.title"><h3>{{ c.title }}</h3><p class="muted">{{ c.text }}</p></article>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.objetivo { padding: var(--e-6); border: 1px solid var(--c-linha); background: rgb(16 35 44 / 0.35); h2 { font-size: 1.25rem; } }
.habilidades { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: var(--e-6); margin-bottom: var(--e-6);
  h3 { font-size: 1rem; color: var(--c-ouro); } ul { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: var(--e-2); }
  li { padding: 0.35rem 0.8rem; border: 1px solid var(--c-linha-forte); font-family: var(--f-titulo); font-size: var(--t-sm); } }
.saber { padding: var(--e-5); border: 1px solid var(--c-linha); h3 { font-size: 1.05rem; } p { margin: 0; font-size: var(--t-sm); } }
.saber__icone { color: var(--c-ouro); margin-bottom: var(--e-3); }
.exploracao { list-style: none; padding: 0; display: grid; gap: var(--e-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  li { border-top: 1px solid var(--c-linha); padding-top: var(--e-4); } h3 { font-size: 1.05rem; } p { font-size: var(--t-sm); } }
.ciclo { margin-top: var(--e-6); h3 { font-size: 1.05rem; } p { font-size: var(--t-sm); } article { border-top: 1px solid var(--c-linha); padding-top: var(--e-4); } }
</style>
