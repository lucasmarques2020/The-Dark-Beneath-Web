<script setup lang="ts">
// Recursos: lista de abas (teclado: setas) e o detalhe do selecionado.
import { computed, ref } from "vue";
import { resources } from "@/content/game";
import GameIcon from "../ui/GameIcon.vue";
import StatusBadge from "../ui/StatusBadge.vue";

const current = ref(0);
const item = computed(() => resources[current.value]!);
const tabs = ref<HTMLButtonElement[]>([]);
function move(step: number) {
  current.value = (current.value + step + resources.length) % resources.length;
  tabs.value[current.value]?.focus();
}
</script>

<template>
  <div class="recursos">
    <div class="recursos__abas" role="tablist" aria-label="Recursos" @keydown.right.prevent="move(1)" @keydown.left.prevent="move(-1)" @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)">
      <button
        v-for="(r, i) in resources" :id="`aba-${r.id}`" :key="r.id" ref="tabs" type="button" role="tab"
        :aria-selected="i === current" :aria-controls="`painel-${r.id}`" :tabindex="i === current ? 0 : -1"
        :class="['recursos__aba', { 'recursos__aba--ativa': i === current }]" @click="current = i"
      >
        <GameIcon :name="r.icon" size="1.6rem" />
        <span>{{ r.name }}</span>
      </button>
    </div>
    <div :id="`painel-${item.id}`" class="recursos__painel" role="tabpanel" :aria-labelledby="`aba-${item.id}`">
      <div class="recursos__cabeca">
        <GameIcon :name="item.icon" size="3.2rem" />
        <div>
          <h3>{{ item.name }}</h3>
          <StatusBadge :status="item.status" />
        </div>
      </div>
      <dl>
        <dt>Origem</dt><dd>{{ item.origin }}</dd>
        <dt>Uso</dt><dd>{{ item.use }}</dd>
        <dt>Como obter</dt><dd>{{ item.how }}</dd>
        <dt>Na progressão</dt><dd>{{ item.progression }}</dd>
      </dl>
    </div>
  </div>
</template>

<style scoped lang="scss">
.recursos { display: grid; grid-template-columns: minmax(0, 15rem) minmax(0, 1fr); gap: var(--e-6); align-items: start; }
.recursos__abas { display: grid; gap: var(--e-1); }
.recursos__aba { display: flex; align-items: center; gap: var(--e-3); padding: var(--e-3) var(--e-4); background: none; border: 1px solid transparent; border-left: 2px solid var(--c-linha);
  color: var(--c-texto-suave); font-family: var(--f-titulo); letter-spacing: 0.08em; text-align: left; cursor: pointer; transition: all var(--transicao);
  &:hover { color: var(--c-pergaminho); background: rgb(185 154 100 / 0.06); }
}
.recursos__aba--ativa { color: var(--c-ouro-claro); border-left-color: var(--c-ouro); background: rgb(185 154 100 / 0.1); }
.recursos__painel { padding: var(--e-6); border: 1px solid var(--c-linha); background: linear-gradient(160deg, rgb(36 67 74 / 0.35), rgb(8 15 19 / 0.6)); min-block-size: 22rem; }
.recursos__cabeca { display: flex; gap: var(--e-4); align-items: center; margin-bottom: var(--e-5); color: var(--c-ouro); h3 { margin-bottom: var(--e-2); } }
dl { display: grid; grid-template-columns: max-content 1fr; gap: var(--e-3) var(--e-5); margin: 0; }
dt { font-family: var(--f-titulo); font-size: var(--t-xs); letter-spacing: 0.16em; text-transform: uppercase; color: var(--c-ouro); padding-top: 0.25rem; }
dd { margin: 0; }
@media (max-width: 760px) {
  .recursos { grid-template-columns: 1fr; }
  .recursos__abas { grid-auto-flow: column; overflow-x: auto; grid-auto-columns: max-content; }
  .recursos__aba { border-left: none; border-bottom: 2px solid var(--c-linha); }
  .recursos__aba--ativa { border-bottom-color: var(--c-ouro); }
  dl { grid-template-columns: 1fr; gap: var(--e-1); dd { margin-bottom: var(--e-3); } }
}
</style>
