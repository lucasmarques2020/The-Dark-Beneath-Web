<script setup lang="ts">
import PageIntro from "@/components/layout/PageIntro.vue";
import DevlogCard from "@/components/game/DevlogCard.vue";
import entries from "@/content/devlog/entries.json";
import type { DevlogEntry } from "@/types/content";
import { currentRelease, development } from "@/content/releases";

const list = entries as DevlogEntry[];
</script>

<template>
  <div>
    <PageIntro eyebrow="Diário de desenvolvimento" title="Etapa por etapa">
      Resumos das etapas do The Dark Beneath, sem os detalhes internos. Cada nota diz se a novidade já está numa versão
      para download ou só no desenvolvimento.
    </PageIntro>
    <section class="section section--tight">
      <div class="container versoes">
        <div><p class="eyebrow">Versão para download</p><p class="versoes__valor">{{ currentRelease?.etapa }} <span class="muted">· {{ currentRelease?.data }}</span></p></div>
        <div><p class="eyebrow">Desenvolvimento</p><p class="versoes__valor">{{ development.etapa }} <span class="muted">· {{ development.data }}</span></p></div>
        <p class="muted versoes__nota">{{ development.nota }}</p>
      </div>
    </section>
    <section class="section">
      <div class="container grid grid--3"><DevlogCard v-for="e in list" :key="e.slug" :entry="e" /></div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.versoes { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); gap: var(--e-5); padding: var(--e-5); border: 1px solid var(--c-linha); }
.versoes__valor { font-family: var(--f-titulo); font-size: 1.6rem; color: var(--c-pergaminho); margin: 0; span { font-size: var(--t-sm); } }
.versoes__nota { grid-column: 1 / -1; margin: 0; font-size: var(--t-sm); }
</style>
