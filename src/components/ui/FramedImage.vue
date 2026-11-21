<script setup lang="ts">
// Imagem redonda dentro da moldura do minimapa do jogo (anel de bússola com os olhos do Kraken).
import SiteImage from "./SiteImage.vue";
defineProps<{ id: string; alt: string }>();
</script>

<template>
  <figure class="moldurada">
    <div class="moldurada__janela"><SiteImage :id="id" :alt="alt" sizes="(max-width: 900px) 80vw, 40vw" /></div>
    <SiteImage id="marca/moldura" alt="" class="moldurada__moldura" fit="contain" sizes="(max-width: 900px) 90vw, 45vw" />
  </figure>
</template>

<style scoped lang="scss">
// A moldura tem 720 × 796; o disco vazado (medido no alfa) vai de x 67–560 e y 208–701 px: 9,3 %/26,1 %, 68,5 % de lado.
.moldurada { position: relative; margin: 0; aspect-ratio: 720 / 796; inline-size: 100%; max-inline-size: 34rem; margin-inline: auto; }
.moldurada__janela { position: absolute; left: 8.9%; top: 25.7%; inline-size: 69.3%; aspect-ratio: 1; border-radius: 50%; overflow: hidden; background: var(--c-oceano);
  :deep(img) { inline-size: 100%; block-size: 100%; object-fit: cover; } }
:deep(.moldurada__moldura) { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; pointer-events: none; }
</style>
