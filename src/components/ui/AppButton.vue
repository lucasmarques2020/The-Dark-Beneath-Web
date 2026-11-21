<script setup lang="ts">
// Botão/link único do site: RouterLink (to), link externo (href) ou <button>.
import { computed } from "vue";
import { RouterLink, type RouteLocationRaw } from "vue-router";

const props = withDefaults(
  defineProps<{ to?: RouteLocationRaw; href?: string; variant?: "primario" | "secundario" | "discreto"; type?: "button" | "submit"; disabled?: boolean }>(),
  { variant: "primario", type: "button", disabled: false },
);
const tag = computed(() => (props.to ? RouterLink : props.href ? "a" : "button"));
</script>

<template>
  <component
    :is="tag"
    :to="to"
    :href="href"
    :type="!to && !href ? type : undefined"
    :disabled="!to && !href ? disabled : undefined"
    :aria-disabled="disabled || undefined"
    :class="['botao', `botao--${variant}`, { 'botao--inativo': disabled }]"
  >
    <slot />
  </component>
</template>

<style scoped lang="scss">
.botao {
  display: inline-flex; align-items: center; justify-content: center; gap: 0.6em;
  min-block-size: 2.9rem; padding: 0.7em 1.5em;
  font-family: var(--f-titulo); font-size: var(--t-sm); letter-spacing: 0.12em; text-transform: uppercase; text-decoration: none;
  border: 1px solid var(--c-ouro); border-radius: var(--raio); cursor: pointer;
  transition: background var(--transicao), color var(--transicao), border-color var(--transicao), box-shadow var(--transicao);
}
.botao--primario {
  // Como os botões do menu do jogo: painel petróleo, borda de latão dupla e um brilho do abismo ao passar.
  background: linear-gradient(180deg, #17343c, #0b1b21); color: var(--c-ouro-claro);
  box-shadow: inset 0 0 0 3px rgb(8 15 19 / 0.9), inset 0 0 0 4px rgb(185 154 100 / 0.45), 0 8px 24px -12px rgb(0 0 0 / 0.9);
  &:hover { color: var(--c-marfim); border-color: var(--c-ouro-claro);
    box-shadow: inset 0 0 0 3px rgb(8 15 19 / 0.9), inset 0 0 0 4px rgb(226 207 154 / 0.6), 0 0 26px -6px var(--c-bio-suave); }
}
.botao--secundario {
  background: rgb(8 15 19 / 0.55); color: var(--c-pergaminho);
  &:hover { background: rgb(185 154 100 / 0.15); color: var(--c-marfim); }
}
.botao--discreto { border-color: transparent; background: none; color: var(--c-ouro-claro); padding-inline: 0.4em; &:hover { color: var(--c-marfim); } }
.botao--inativo, .botao:disabled { opacity: 0.45; cursor: not-allowed; pointer-events: none; }
</style>
