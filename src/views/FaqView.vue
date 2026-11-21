<script setup lang="ts">
import PageIntro from "@/components/layout/PageIntro.vue";
import { faq } from "@/content/faq";
</script>

<template>
  <div>
    <PageIntro eyebrow="Ajuda" title="Perguntas frequentes" />
    <section class="section">
      <div class="container prose">
        <details v-for="item in faq" :key="item.q" class="pergunta">
          <summary>{{ item.q }}</summary>
          <p>{{ item.a }}</p>
        </details>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.pergunta { border-bottom: 1px solid var(--c-linha); padding: var(--e-4) 0;
  summary { cursor: pointer; font-family: var(--f-titulo); letter-spacing: 0.04em; color: var(--c-pergaminho); list-style: none; display: flex; justify-content: space-between; gap: var(--e-4);
    &::after { content: "+"; color: var(--c-ouro); } &::-webkit-details-marker { display: none; } }
  &[open] summary::after { content: "−"; }
  p { margin: var(--e-3) 0 0; color: var(--c-texto-suave); }
}
</style>
