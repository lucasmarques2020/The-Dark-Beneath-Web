<script setup lang="ts">
import { DATA_VERSION, ships } from "@/content/game";
import GameIcon from "../ui/GameIcon.vue";
import StatusBadge from "../ui/StatusBadge.vue";
import SiteImage from "../ui/SiteImage.vue";
</script>

<template>
  <div class="navios">
    <article v-for="s in ships" :key="s.id" v-reveal class="navio">
      <div v-if="s.image" class="navio__foto"><SiteImage :id="s.image" :alt="`Captura do jogo: ${s.name}`" sizes="(max-width: 700px) 92vw, 30vw" /></div>
      <GameIcon :name="s.icon" size="3rem" class="navio__icone" />
      <h3>{{ s.name }}</h3>
      <p>{{ s.purpose }}</p>
      <dl>
        <dt>Requisitos</dt><dd>{{ s.requirements }}</dd>
        <dt>Tripulação</dt><dd>{{ s.crew }}</dd>
        <dt>Evolução</dt><dd>{{ s.evolution }}</dd>
        <dt>Uso</dt><dd>{{ s.use }}</dd>
        <dt>Diferença</dt><dd>{{ s.difference }}</dd>
      </dl>
      <StatusBadge :status="s.status" />
    </article>
  </div>
  <p class="muted nota">Números da tripulação referentes ao {{ DATA_VERSION }}; podem mudar com o balanceamento.</p>
</template>

<style scoped lang="scss">
.navios { display: grid; gap: var(--e-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr)); }
.navio { padding: var(--e-6) var(--e-5); border: 1px solid var(--c-linha); background: linear-gradient(180deg, rgb(16 35 44 / 0.8), rgb(8 15 19 / 0.9)); position: relative;
  &::before { content: ""; position: absolute; inset: 6px; border: 1px solid rgb(185 154 100 / 0.12); pointer-events: none; }
}
.navio__foto { margin: calc(-1 * var(--e-6)) calc(-1 * var(--e-5)) var(--e-4); aspect-ratio: 16 / 9; overflow: hidden; :deep(img) { block-size: 100%; } }
.navio__icone { color: var(--c-ouro); margin-bottom: var(--e-4); }
dl { display: grid; gap: var(--e-1); margin: var(--e-4) 0; font-size: var(--t-sm); }
dt { font-family: var(--f-titulo); font-size: 0.7rem; letter-spacing: 0.16em; text-transform: uppercase; color: var(--c-ouro); margin-top: var(--e-2); }
dd { margin: 0; }
.nota { font-size: var(--t-xs); margin-top: var(--e-4); }
</style>
