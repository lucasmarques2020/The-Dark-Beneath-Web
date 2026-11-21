<script setup lang="ts">
import { loop } from "@/content/game";
</script>

<template>
  <ol class="ciclo">
    <li v-for="(step, i) in loop" :key="step.title" v-reveal class="ciclo__passo">
      <span class="ciclo__numero" aria-hidden="true">{{ String(i + 1).padStart(2, "0") }}</span>
      <div>
        <h3 class="ciclo__titulo">{{ step.title }}</h3>
        <p class="muted">{{ step.text }}</p>
      </div>
    </li>
  </ol>
</template>

<style scoped lang="scss">
.ciclo { list-style: none; padding: 0; margin: 0; display: grid; gap: 0; grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); counter-reset: passo; }
.ciclo__passo { display: grid; grid-template-columns: auto 1fr; gap: var(--e-4); padding: var(--e-5) var(--e-4); border-top: 1px solid var(--c-linha); position: relative; }
.ciclo__numero { font-family: var(--f-titulo); font-size: 1.6rem; color: var(--c-ouro); opacity: 0.75; line-height: 1; padding-top: 0.2rem; }
.ciclo__titulo { font-size: 1.05rem; margin-bottom: var(--e-2); }
p { margin: 0; font-size: var(--t-sm); }
</style>
