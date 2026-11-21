<script setup lang="ts">
import { computed, ref } from "vue";
import PageIntro from "@/components/layout/PageIntro.vue";
import CreaturePlate from "@/components/game/CreaturePlate.vue";
import KrakenFeature from "@/components/game/KrakenFeature.vue";
import { creatures } from "@/content/creatures";
import type { CreatureHabitat } from "@/types/content";

const habitats: (CreatureHabitat | "Todas")[] = ["Todas", "Mar aberto", "Costa", "Terra", "Profundezas"];
const filter = ref<CreatureHabitat | "Todas">("Todas");
const list = computed(() => creatures.filter((c) => c.id !== "kraken" && (filter.value === "Todas" || c.habitat === filter.value)));
</script>

<template>
  <div>
    <PageIntro eyebrow="Registros marítimos" title="Bestiário">
      Um caderno de bordo das criaturas do arquipélago. Cada página é completada com o que se descobre no jogo — por
      isso algumas ainda são só silhueta, e nenhum ponto fraco está escrito aqui.
    </PageIntro>
    <section class="section section--abismo"><div class="container"><KrakenFeature /></div></section>
    <section class="section">
      <div class="container">
        <div class="filtros" role="group" aria-label="Filtrar por habitat">
          <button v-for="h in habitats" :key="h" type="button" :aria-pressed="filter === h" :class="['filtro', { 'filtro--ativo': filter === h }]" @click="filter = h">{{ h }}</button>
        </div>
        <div class="pranchas">
          <CreaturePlate v-for="c in list" :key="c.id" :creature="c" />
        </div>
        <p class="muted nota">Ilustrações a tinta geradas dos modelos do próprio jogo. O Caranguejo gigante aparece sem ilustração enquanto a licença do modelo dele não é confirmada.</p>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.section--abismo { background: radial-gradient(ellipse 60% 70% at 25% 50%, rgb(16 35 44 / 0.9), var(--c-abismo) 70%); border-bottom: 1px solid var(--c-linha); }
.filtros { display: flex; flex-wrap: wrap; gap: var(--e-2); margin-bottom: var(--e-6); }
.filtro { padding: 0.45rem 0.9rem; background: none; border: 1px solid var(--c-linha); border-radius: var(--raio); color: var(--c-texto-suave); font-family: var(--f-titulo); font-size: var(--t-xs); letter-spacing: 0.1em; cursor: pointer; }
.filtro--ativo { color: var(--c-abismo); background: var(--c-ouro); border-color: var(--c-ouro); }
.pranchas { display: grid; gap: var(--e-6); }
.nota { margin-top: var(--e-6); font-size: var(--t-sm); }
</style>
