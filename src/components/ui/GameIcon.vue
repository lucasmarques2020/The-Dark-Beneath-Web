<script setup lang="ts">
// Ícone do jogo (SVG branco sobre transparente) colorido pelo CSS: a cor vem de "currentColor" (máscara).
// A URL vai entre aspas: os SVGs pequenos viram data URI (assetsInlineLimit) e quebrariam o url() sem aspas.
import { computed } from "vue";

const props = withDefaults(defineProps<{ name: string; size?: string; label?: string }>(), { size: "1.5rem", label: "" });
const icons = import.meta.glob("../../assets/icons/*.svg", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const url = computed(() => icons[`../../assets/icons/${props.name}.svg`] ?? "");
</script>

<template>
  <span
    class="game-icon"
    :role="label ? 'img' : undefined"
    :aria-label="label || undefined"
    :aria-hidden="label ? undefined : 'true'"
    :style="{ '--icon': `url(${JSON.stringify(url)})`, '--size': size }"
  />
</template>

<style scoped lang="scss">
.game-icon {
  display: inline-block;
  inline-size: var(--size);
  block-size: var(--size);
  flex: none;
  background-color: currentColor;
  mask: var(--icon) center / contain no-repeat;
  -webkit-mask: var(--icon) center / contain no-repeat;
}
</style>
