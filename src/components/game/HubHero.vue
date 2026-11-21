<script setup lang="ts">
// Abertura com o HUB do jogo: o vídeo do menu inicial em laço (sem áudio) e o logo. Sem reprodução automática com
// movimento reduzido ou economia de dados: fica o quadro do HUB.
import { onMounted, ref } from "vue";
import SiteImage from "../ui/SiteImage.vue";

const showVideo = ref(false);
onMounted(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  showVideo.value = !reduce && !saveData;
});
</script>

<template>
  <div class="hub" aria-hidden="true">
    <SiteImage id="hero/hub" alt="" eager sizes="100vw" class="hub__quadro" />
    <video v-if="showVideo" class="hub__video" autoplay muted loop playsinline preload="auto" poster="/images/hero/hub-1280.webp">
      <source src="/videos/hub-768.mp4" type="video/mp4" media="(max-width: 800px)" />
      <source src="/videos/hub-1280.mp4" type="video/mp4" />
    </video>
    <div class="hub__vinheta" />
    <div class="hub__nevoa" />
  </div>
</template>

<style scoped lang="scss">
.hub { position: absolute; inset: 0; overflow: hidden; background: var(--c-abismo); }
.hub__quadro, .hub__video { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover; }
:deep(.hub__quadro) { block-size: 100%; }
.hub__vinheta { position: absolute; inset: 0;
  background: radial-gradient(ellipse 75% 65% at 50% 42%, rgb(8 15 19 / 0.15), rgb(4 8 10 / 0.75) 85%),
    linear-gradient(180deg, rgb(8 15 19 / 0.55), transparent 25%, transparent 70%, var(--c-abismo)); }
.hub__nevoa { position: absolute; inset: auto -20% 4%; block-size: 35%; background: radial-gradient(ellipse 50% 50% at 50% 50%, rgb(120 190 185 / 0.1), transparent 70%);
  filter: blur(10px); animation: nevoa 40s linear infinite alternate; }
@keyframes nevoa { from { transform: translateX(-10%); } to { transform: translateX(10%); } }
</style>
