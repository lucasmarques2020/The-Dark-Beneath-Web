<script setup lang="ts">
import { computed, watchEffect } from "vue";
import { RouterLink } from "vue-router";
import PageIntro from "@/components/layout/PageIntro.vue";
import SiteImage from "@/components/ui/SiteImage.vue";
import entries from "@/content/devlog/entries.json";
import type { DevlogEntry } from "@/types/content";
import { applySeo } from "@/composables/useSeo";

const props = defineProps<{ slug: string }>();
const entry = computed(() => (entries as DevlogEntry[]).find((e) => e.slug === props.slug));
const label = { publicada: "Na versão para download", desenvolvimento: "Só no desenvolvimento (ainda sem download)", anterior: "Incluída nas versões seguintes" };
watchEffect(() => {
  if (entry.value) applySeo(`/diario/${entry.value.slug}`, { title: `${entry.value.title} — Diário — The Dark Beneath`, description: entry.value.summary });
});
</script>

<template>
  <div v-if="entry">
    <PageIntro :eyebrow="`Etapa ${entry.stage} · ${entry.date}`" :title="entry.title">{{ entry.summary }}</PageIntro>
    <article class="section">
      <div class="container prose">
        <figure v-if="entry.image" class="figura"><SiteImage :id="entry.image.key" :alt="entry.image.alt" /><figcaption>{{ entry.image.alt }}</figcaption></figure>
        <p class="eyebrow">{{ label[entry.availability] }}</p>
        <h2>Principais mudanças</h2>
        <ul><li v-for="c in entry.changes" :key="c">{{ c }}</li></ul>
        <p><RouterLink to="/diario">← Voltar ao diário</RouterLink></p>
      </div>
    </article>
  </div>
  <div v-else class="section container"><h1>Nota não encontrada</h1><RouterLink to="/diario">Voltar ao diário</RouterLink></div>
</template>

<style scoped lang="scss">
.figura { margin: 0 0 var(--e-6); figcaption { font-size: var(--t-xs); color: var(--c-texto-suave); margin-top: var(--e-2); } :deep(img) { border: 1px solid var(--c-linha); } }
.section.container { padding-top: calc(var(--cabecalho) + var(--e-8)); }
</style>
