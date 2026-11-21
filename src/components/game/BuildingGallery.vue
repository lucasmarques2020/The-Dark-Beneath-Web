<script setup lang="ts">
import { computed, ref } from "vue";
import { buildings } from "@/content/game";
import type { BuildingCategory } from "@/types/content";
import GameIcon from "../ui/GameIcon.vue";
import StatusBadge from "../ui/StatusBadge.vue";
import SiteImage from "../ui/SiteImage.vue";

const categories: (BuildingCategory | "Todas")[] = ["Todas", "Habitação", "Armazenamento", "Produção", "Conhecimento", "Defesa", "Infraestrutura naval"];
const filter = ref<BuildingCategory | "Todas">("Todas");
const shown = computed(() => (filter.value === "Todas" ? buildings : buildings.filter((b) => b.category === filter.value)));
</script>

<template>
  <div>
    <div class="filtros" role="group" aria-label="Filtrar por categoria">
      <button v-for="c in categories" :key="c" type="button" :aria-pressed="filter === c" :class="['filtro', { 'filtro--ativo': filter === c }]" @click="filter = c">{{ c }}</button>
    </div>
    <ul class="construcoes">
      <li v-for="b in shown" :key="b.id" class="construcao">
        <div v-if="b.image" class="construcao__foto"><SiteImage :id="b.image" :alt="`Captura do jogo: ${b.name}`" sizes="(max-width: 700px) 92vw, 22vw" /></div>
        <div class="construcao__icone"><GameIcon :name="b.icon" size="2.2rem" /></div>
        <p class="construcao__categoria">{{ b.category }}</p>
        <h3>{{ b.name }}</h3>
        <p>{{ b.role }}</p>
        <p class="muted construcao__detalhe"><strong>Níveis:</strong> {{ b.levels }}. {{ b.importance }}</p>
        <p v-if="b.note" class="construcao__nota">{{ b.note }}</p>
        <StatusBadge :status="b.status" />
      </li>
    </ul>
  </div>
</template>

<style scoped lang="scss">
.filtros { display: flex; flex-wrap: wrap; gap: var(--e-2); margin-bottom: var(--e-5); }
.filtro { padding: 0.45rem 0.9rem; background: none; border: 1px solid var(--c-linha); border-radius: var(--raio); color: var(--c-texto-suave); font-family: var(--f-titulo); font-size: var(--t-xs); letter-spacing: 0.1em; cursor: pointer;
  &:hover { color: var(--c-pergaminho); border-color: var(--c-linha-forte); }
}
.filtro--ativo { color: var(--c-abismo); background: var(--c-ouro); border-color: var(--c-ouro); }
.construcoes { list-style: none; margin: 0; padding: 0; display: grid; gap: 1px; background: var(--c-linha); grid-template-columns: repeat(auto-fill, minmax(min(100%, 16.5rem), 1fr)); border: 1px solid var(--c-linha); }
.construcao { background: var(--c-abismo); padding: var(--e-5); display: flex; flex-direction: column; gap: var(--e-2);
  h3 { margin: 0; font-size: 1.1rem; } p { margin: 0; font-size: var(--t-sm); }
  :deep(.status) { margin-top: auto; align-self: flex-start; }
}
.construcao__icone { color: var(--c-ouro); margin-bottom: var(--e-2); }
.construcao__foto { margin: calc(-1 * var(--e-5)) calc(-1 * var(--e-5)) var(--e-3); aspect-ratio: 16 / 9; overflow: hidden; :deep(img) { block-size: 100%; } }
.construcao__categoria { font-family: var(--f-titulo); font-size: 0.7rem !important; letter-spacing: 0.2em; text-transform: uppercase; color: var(--c-agua-costeira); }
.construcao__detalhe { margin-bottom: var(--e-2) !important; }
.construcao__nota { font-style: italic; color: var(--c-ouro-claro); font-size: var(--t-xs) !important; margin-bottom: var(--e-2) !important; }
</style>
