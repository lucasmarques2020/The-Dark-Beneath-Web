<script setup lang="ts">
// Imagem responsiva a partir do manifesto (scripts/build/preparar_imagens.py): WebP com srcset, dimensões fixas
// (sem salto de layout), lazy por padrão.
import { computed } from "vue";
import manifest from "@/content/image-manifest.json";

type Variant = { src: string; w: number; h: number };
const props = withDefaults(defineProps<{ id: string; alt: string; sizes?: string; eager?: boolean; fit?: "cover" | "contain" }>(), {
  sizes: "100vw",
  eager: false,
  fit: "cover",
});
const variants = computed(() => ((manifest as Record<string, Variant[]>)[props.id] ?? []) as Variant[]);
const largest = computed(() => variants.value[variants.value.length - 1]);
const srcset = computed(() => variants.value.map((v) => `${v.src} ${v.w}w`).join(", "));
</script>

<template>
  <img
    v-if="largest"
    :src="largest.src"
    :srcset="srcset"
    :sizes="sizes"
    :width="largest.w"
    :height="largest.h"
    :alt="alt"
    :loading="eager ? 'eager' : 'lazy'"
    :fetchpriority="eager ? 'high' : 'auto'"
    decoding="async"
    :class="['site-image', `site-image--${fit}`]"
  />
  <div v-else class="site-image site-image--vazia" role="img" :aria-label="alt">
    <span>Imagem em preparação</span>
  </div>
</template>

<style scoped lang="scss">
.site-image { inline-size: 100%; block-size: auto; }
.site-image--cover { object-fit: cover; }
.site-image--contain { object-fit: contain; }
.site-image--vazia {
  display: grid; place-items: center; aspect-ratio: 4 / 3;
  background: repeating-linear-gradient(135deg, rgb(185 154 100 / 0.06) 0 12px, transparent 12px 24px), var(--c-oceano);
  border: 1px dashed var(--c-linha); color: var(--c-texto-suave); font-size: var(--t-sm);
}
</style>
