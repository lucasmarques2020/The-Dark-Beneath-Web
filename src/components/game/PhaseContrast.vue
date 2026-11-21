<script setup lang="ts">
// Calmaria × tempestade: alternar muda a luz da seção (sem animação com movimento reduzido).
import { ref } from "vue";
import { phases } from "@/content/game";
import GameIcon from "../ui/GameIcon.vue";

const storm = ref(false);
</script>

<template>
  <div :class="['fases', { 'fases--tempestade': storm }]">
    <div class="fases__chuva" aria-hidden="true" />
    <div class="fases__relampago" aria-hidden="true" />
    <div class="fases__conteudo">
      <div class="fases__seletor" role="group" aria-label="Escolha a fase">
        <button type="button" :aria-pressed="!storm" @click="storm = false">Calmaria</button>
        <button type="button" :aria-pressed="storm" @click="storm = true"><GameIcon name="lightning-storm" size="1.1rem" /> Tempestade</button>
      </div>
      <div class="fases__painel" aria-live="polite">
        <h3>{{ storm ? phases.storm.title : phases.calm.title }}</h3>
        <ul>
          <li v-for="p in (storm ? phases.storm.points : phases.calm.points)" :key="p">{{ p }}</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.fases { position: relative; overflow: hidden; border: 1px solid var(--c-linha); padding: var(--e-7) var(--e-6); transition: background 900ms ease;
  background: radial-gradient(ellipse at 70% 0%, rgb(66 103 99 / 0.45), transparent 60%), linear-gradient(180deg, #16323a, #0c1b21);
}
.fases--tempestade { background: radial-gradient(ellipse at 30% 0%, rgb(120 59 54 / 0.35), transparent 60%), linear-gradient(180deg, #0a1418, #050a0c); }
.fases__chuva { position: absolute; inset: -50% 0 0; opacity: 0; transition: opacity 600ms ease;
  background: repeating-linear-gradient(105deg, transparent 0 14px, rgb(225 221 209 / 0.07) 14px 15px); animation: chuva 0.6s linear infinite; }
.fases--tempestade .fases__chuva { opacity: 1; }
@keyframes chuva { to { transform: translateY(30px) translateX(-8px); } }
.fases__relampago { position: absolute; inset: 0; background: rgb(225 221 209 / 0.12); opacity: 0; }
.fases--tempestade .fases__relampago { animation: relampago 7s infinite; }
@keyframes relampago { 0%, 91%, 95%, 100% { opacity: 0; } 92%, 94% { opacity: 1; } }
.fases__conteudo { position: relative; }
.fases__seletor { display: inline-flex; border: 1px solid var(--c-linha-forte); margin-bottom: var(--e-6);
  button { display: inline-flex; align-items: center; gap: 0.4em; padding: 0.6rem 1.2rem; background: none; border: 0; color: var(--c-texto-suave); font-family: var(--f-titulo); letter-spacing: 0.1em; cursor: pointer; }
  button[aria-pressed="true"] { background: var(--c-ouro); color: var(--c-abismo); }
}
.fases--tempestade .fases__seletor button[aria-pressed="true"] { background: var(--c-perigo-claro); color: var(--c-marfim); }
ul { display: grid; gap: var(--e-3); padding-left: 1.2rem; max-inline-size: 42rem; }
</style>
