<script setup lang="ts">
import SiteImage from "../ui/SiteImage.vue";
import OrnamentRule from "../ui/OrnamentRule.vue";
defineProps<{ eyebrow?: string; title: string; image?: string; imageAlt?: string }>();
</script>

<template>
  <header class="intro">
    <div v-if="image" class="intro__fundo" aria-hidden="true"><SiteImage :id="image" :alt="imageAlt ?? ''" eager /></div>
    <div class="container intro__conteudo">
      <p v-if="eyebrow" class="eyebrow">{{ eyebrow }}</p>
      <h1>{{ title }}</h1>
      <OrnamentRule />
      <div v-if="$slots.default" class="lead intro__lead"><slot /></div>
    </div>
  </header>
</template>

<style scoped lang="scss">
.intro { position: relative; padding: calc(var(--cabecalho) + var(--e-8)) 0 var(--e-8); overflow: hidden; border-bottom: 1px solid var(--c-linha);
  background: radial-gradient(ellipse 70% 80% at 80% 0%, rgb(36 67 74 / 0.5), transparent 70%), var(--c-abismo); }
.intro__fundo { position: absolute; inset: 0; opacity: 0.22; :deep(img) { block-size: 100%; } &::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgb(8 15 19 / 0.4), var(--c-abismo)); } }
.intro__conteudo { position: relative; }
.intro__lead { margin-top: var(--e-4); }
</style>
