<script setup lang="ts">
// Clipe curto em laço ("GIF" em vídeo: menor e mais nítido). Sem som; só toca quando está na tela; com movimento
// reduzido não toca sozinho (fica a capa e um botão de reproduzir).
import { onBeforeUnmount, onMounted, ref } from "vue";
import manifest from "@/content/image-manifest.json";

const props = defineProps<{ src: string; poster: string; label: string }>();
const video = ref<HTMLVideoElement | null>(null);
const playing = ref(false);
const reduced = ref(false);
let observer: IntersectionObserver | null = null;

type Variant = { src: string; w: number };
const posterUrl = ((manifest as Record<string, Variant[]>)[props.poster] ?? []).slice(-1)[0]?.src ?? "";

function play() {
  void video.value?.play().then(() => (playing.value = true)).catch(() => (playing.value = false));
}
function pause() {
  video.value?.pause();
  playing.value = false;
}
function toggle() {
  if (playing.value) pause();
  else play();
}
onMounted(() => {
  reduced.value = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced.value || !video.value || typeof IntersectionObserver === "undefined") return;
  observer = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? play() : pause()), { threshold: 0.35 });
  observer.observe(video.value);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div class="loop">
    <video ref="video" :poster="posterUrl" muted loop playsinline preload="none" :aria-label="label" @click="toggle">
      <source :src="src" type="video/mp4" />
    </video>
    <button type="button" class="loop__botao" :aria-label="playing ? `Pausar: ${label}` : `Reproduzir: ${label}`" @click="toggle">
      <span aria-hidden="true">{{ playing ? "❚❚" : "▶" }}</span>
    </button>
  </div>
</template>

<style scoped lang="scss">
.loop { position: relative; background: var(--c-oceano); aspect-ratio: 16 / 9; overflow: hidden; }
video { inline-size: 100%; block-size: 100%; object-fit: cover; display: block; cursor: pointer; }
.loop__botao { position: absolute; right: var(--e-3); bottom: var(--e-3); inline-size: 2.5rem; block-size: 2.5rem; border-radius: 50%;
  border: 1px solid var(--c-linha-forte); background: rgb(8 15 19 / 0.7); color: var(--c-pergaminho); cursor: pointer; font-size: 0.8rem;
  &:hover { background: rgb(8 15 19 / 0.9); border-color: var(--c-ouro); } }
</style>
