<script setup lang="ts">
// Abertura: as camadas do menu inicial do jogo (renders dos modelos próprios) em parallax moderado, o tentáculo
// animado pela folha de quadros do menu (24 quadros, animação CSS em passos), névoa, ondas e partículas leves.
// Movimento reduzido: tudo parado (um quadro, sem parallax).
import { onBeforeUnmount, onMounted, ref } from "vue";
import SiteImage from "../ui/SiteImage.vue";

const offset = ref(0);
let frame = 0;
let reduce = false;
function onScroll() {
  if (reduce || frame) return;
  frame = requestAnimationFrame(() => {
    offset.value = Math.min(window.scrollY, 900);
    frame = 0;
  });
}
onMounted(() => {
  reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.addEventListener("scroll", onScroll, { passive: true });
});
onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll);
  if (frame) cancelAnimationFrame(frame);
});
</script>

<template>
  <div class="cena" aria-hidden="true">
    <div class="cena__ceu" />
    <div class="cena__lua" :style="{ transform: `translateY(${offset * 0.12}px)` }" />
    <div class="cena__tentaculo cena__tentaculo--esq" :style="{ transform: `translateY(${offset * 0.28}px)` }" />
    <div class="cena__tentaculo cena__tentaculo--dir" :style="{ transform: `translateY(${offset * 0.22}px) scaleX(-1)` }" />
    <div class="cena__gale" :style="{ transform: `translateY(${offset * 0.18}px)` }">
      <SiteImage id="hero/gale" alt="" sizes="30vw" eager fit="contain" />
    </div>
    <div class="cena__vila" :style="{ transform: `translateY(${offset * 0.1}px)` }">
      <SiteImage id="hero/vila" alt="" sizes="(max-width: 800px) 100vw, 60vw" eager fit="contain" />
    </div>
    <div class="cena__mar">
      <span class="onda onda--1" /><span class="onda onda--2" /><span class="onda onda--3" />
    </div>
    <div class="cena__nevoa cena__nevoa--1" /><div class="cena__nevoa cena__nevoa--2" />
    <div class="cena__particulas" />
    <div class="cena__vinheta" />
  </div>
</template>

<style scoped lang="scss">
.cena { position: absolute; inset: 0; overflow: hidden; background: var(--c-abismo); }
.cena__ceu { position: absolute; inset: 0; background:
  radial-gradient(ellipse 60% 45% at 70% 18%, rgb(66 103 99 / 0.35), transparent 70%),
  linear-gradient(180deg, #0b1a21 0%, #10232c 42%, #0d1d24 56%, #071014 100%); }
.cena__lua { position: absolute; top: 12%; right: 18%; inline-size: clamp(3rem, 7vw, 6rem); aspect-ratio: 1; border-radius: 50%;
  background: radial-gradient(circle at 40% 40%, #e9e1c8, #b9a983 60%, #8b7c5c); box-shadow: 0 0 80px 20px rgb(225 221 209 / 0.12); opacity: 0.8; }
// Folha 1680 × 1024 (quadros 280 × 256, 6 colunas × 4 linhas): background-size em % e passos por linha/coluna.
.cena__tentaculo { position: absolute; bottom: 14%; inline-size: clamp(9rem, 22vw, 20rem); aspect-ratio: 280 / 256;
  background: url("/images/hero/tentaculo_folha-1680.webp") 0 0 / 600% 400% no-repeat; filter: brightness(0.75) saturate(0.8);
  animation: tentaculo-x 1.3s steps(6) infinite, tentaculo-y 5.2s steps(4) infinite; opacity: 0.85; }
.cena__tentaculo--esq { left: -2%; }
.cena__tentaculo--dir { right: -3%; bottom: 18%; inline-size: clamp(7rem, 16vw, 15rem); animation-delay: -2.1s, -2.1s; opacity: 0.6; }
@keyframes tentaculo-x { to { background-position-x: 120%; } }
@keyframes tentaculo-y { to { background-position-y: 133.333%; } }
.cena__gale { position: absolute; left: 4%; bottom: 24%; inline-size: clamp(9rem, 24vw, 24rem); filter: brightness(0.9); }
.cena__vila { position: absolute; right: 2%; bottom: 25%; inline-size: clamp(18rem, 52vw, 58rem); }
.cena__mar { position: absolute; inset: auto 0 0; block-size: 30%; background: linear-gradient(180deg, rgb(16 35 44 / 0.2), #081218 70%); }
.onda { position: absolute; left: -10%; inline-size: 120%; block-size: 2px; background: linear-gradient(90deg, transparent, rgb(225 221 209 / 0.14), transparent);
  animation: onda 9s ease-in-out infinite; }
.onda--1 { top: 12%; } .onda--2 { top: 38%; animation-duration: 12s; animation-delay: -4s; } .onda--3 { top: 66%; animation-duration: 15s; animation-delay: -7s; opacity: 0.6; }
@keyframes onda { 0%, 100% { transform: translateX(-4%) scaleY(1); } 50% { transform: translateX(4%) scaleY(1.6); } }
.cena__nevoa { position: absolute; inset: auto -20% 8%; block-size: 40%; background: radial-gradient(ellipse 50% 50% at 50% 50%, rgb(150 170 170 / 0.12), transparent 70%);
  filter: blur(8px); animation: nevoa 38s linear infinite; }
.cena__nevoa--2 { bottom: 22%; opacity: 0.7; animation-duration: 55s; animation-direction: reverse; }
@keyframes nevoa { from { transform: translateX(-12%); } to { transform: translateX(12%); } }
.cena__particulas { position: absolute; inset: 0; background-image:
  radial-gradient(1px 1px at 12% 30%, rgb(225 221 209 / 0.5), transparent), radial-gradient(1px 1px at 33% 62%, rgb(225 221 209 / 0.35), transparent),
  radial-gradient(1.5px 1.5px at 58% 40%, rgb(111 179 169 / 0.4), transparent), radial-gradient(1px 1px at 81% 70%, rgb(225 221 209 / 0.3), transparent),
  radial-gradient(1px 1px at 92% 22%, rgb(225 221 209 / 0.4), transparent);
  animation: particulas 24s linear infinite; opacity: 0.7; }
@keyframes particulas { from { transform: translateY(0); } to { transform: translateY(-40px); } }
.cena__vinheta { position: absolute; inset: 0; background: radial-gradient(ellipse 80% 70% at 50% 45%, transparent 40%, rgb(4 8 10 / 0.85)), linear-gradient(180deg, rgb(8 15 19 / 0.55), transparent 35%, transparent 70%, var(--c-abismo)); }
@media (max-width: 800px) {
  .cena__gale { inline-size: 40vw; bottom: 30%; }
  .cena__vila { inline-size: 95vw; right: -10%; bottom: 22%; opacity: 0.8; }
  .cena__tentaculo--dir { display: none; }
}
@media (prefers-reduced-motion: reduce) { .cena__tentaculo { animation: none; } }
</style>
