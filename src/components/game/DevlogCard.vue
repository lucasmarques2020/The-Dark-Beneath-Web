<script setup lang="ts">
import { RouterLink } from "vue-router";
import type { DevlogEntry } from "@/types/content";
import SiteImage from "../ui/SiteImage.vue";

defineProps<{ entry: DevlogEntry }>();
const label: Record<DevlogEntry["availability"], string> = {
  publicada: "Na versão para download",
  desenvolvimento: "Só no desenvolvimento (ainda sem download)",
  anterior: "Incluída nas versões seguintes",
};
const date = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
</script>

<template>
  <article class="registro">
    <RouterLink :to="`/diario/${entry.slug}`" class="registro__link">
      <div v-if="entry.image" class="registro__imagem"><SiteImage :id="entry.image.key" :alt="entry.image.alt" sizes="(max-width: 700px) 92vw, 30vw" /></div>
      <div class="registro__corpo">
        <p class="registro__meta"><time :datetime="entry.date">{{ date(entry.date) }}</time> · Etapa {{ entry.stage }}</p>
        <h3>{{ entry.title }}</h3>
        <p class="muted">{{ entry.summary }}</p>
        <p :class="['registro__disponivel', `registro__disponivel--${entry.availability}`]">{{ label[entry.availability] }}</p>
      </div>
    </RouterLink>
  </article>
</template>

<style scoped lang="scss">
.registro { border: 1px solid var(--c-linha); background: rgb(16 35 44 / 0.4); transition: border-color var(--transicao), transform var(--transicao);
  &:hover { border-color: var(--c-linha-forte); transform: translateY(-2px); }
}
.registro__link { display: grid; color: inherit; text-decoration: none; block-size: 100%; }
.registro__imagem { aspect-ratio: 16 / 9; overflow: hidden; background: var(--c-oceano); :deep(img) { block-size: 100%; } }
.registro__corpo { padding: var(--e-5); h3 { font-size: 1.15rem; } p { font-size: var(--t-sm); } }
.registro__meta { font-family: var(--f-titulo); font-size: var(--t-xs) !important; letter-spacing: 0.12em; color: var(--c-ouro); }
.registro__disponivel { margin: 0; font-size: var(--t-xs) !important; font-style: italic; }
.registro__disponivel--publicada { color: var(--c-ouro-claro); }
.registro__disponivel--desenvolvimento { color: var(--c-bio); }
</style>
