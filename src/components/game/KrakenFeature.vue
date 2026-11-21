<script setup lang="ts">
import FramedImage from "../ui/FramedImage.vue";
import SiteImage from "../ui/SiteImage.vue";
import StatusBadge from "../ui/StatusBadge.vue";
import AppButton from "../ui/AppButton.vue";
</script>

<template>
  <div class="kraken">
    <div class="kraken__arte" v-reveal>
      <FramedImage id="galeria/kraken-ataque" alt="Captura do jogo: braço do Kraken erguido sobre o mar na tempestade" />
    </div>
    <div class="kraken__texto" v-reveal>
      <p class="eyebrow">A maior ameaça</p>
      <h2>O Kraken</h2>
      <p class="lead">Só a tempestade o acorda. O corpo fica longe, no mar aberto; os braços emergem em volta de quem está na água e tateiam a costa à procura de calor.</p>
      <p>Na calmaria ele às vezes ronda um barco, ou passa só como uma sombra sob a superfície. Na tempestade, quem está no mar vira alvo.</p>
      <ul class="kraken__fatos">
        <li><strong>Escala.</strong> Um corpo colossal submerso, braços que emergem por todo o entorno e uma boca que abre um redemoinho no mar.</li>
        <li><strong>Defesa.</strong> As torres e os arpões respondem aos braços expostos — o corpo continua fora de alcance. <StatusBadge status="implementado" /></li>
        <li><strong>Corpo vivo.</strong> Esqueleto de 20 ossos e seis animações feitas à mão: respirar, contrair, emergir, submergir, recuar e ameaçar. <StatusBadge status="implementado" /></li>
      </ul>
      <AppButton to="/bestiario" variant="secundario">Abrir o Bestiário</AppButton>
    </div>
    <div class="kraken__faixa">
      <figure><SiteImage id="galeria/kraken-bracos" alt="Captura do jogo: os braços do Kraken cercam uma galé" sizes="(max-width: 900px) 92vw, 33vw" /><figcaption>Os braços cercam a galé</figcaption></figure>
      <figure><SiteImage id="galeria/kraken-hud" alt="Captura do jogo com a interface: o Kraken ataca perto da ilha; o minimapa acende em vermelho" sizes="(max-width: 900px) 92vw, 33vw" /><figcaption>Com a interface: alerta e minimapa em vermelho</figcaption></figure>
      <figure><SiteImage id="galeria/kraken-corpo" alt="Captura do jogo: o corpo do Kraken emerge longe, no mar aberto" sizes="(max-width: 900px) 92vw, 33vw" /><figcaption>O corpo, longe, no mar aberto</figcaption></figure>
    </div>
  </div>
</template>

<style scoped lang="scss">
.kraken { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: var(--e-7); align-items: center; }
.kraken__arte { position: relative;
  &::before { content: ""; position: absolute; inset: 15% 15% 5%; background: radial-gradient(circle, rgb(76 199 189 / 0.18), transparent 70%); filter: blur(30px); } }
.kraken__fatos { list-style: none; padding: 0; display: grid; gap: var(--e-3); margin: var(--e-5) 0 var(--e-6);
  li { padding-left: var(--e-4); border-left: 1px solid var(--c-ouro); }
  :deep(.status) { margin-left: var(--e-2); vertical-align: middle; } }
.kraken__faixa { grid-column: 1 / -1; display: grid; gap: var(--e-4); grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  figure { margin: 0; border: 1px solid var(--c-linha); :deep(img) { aspect-ratio: 16 / 9; block-size: auto; } }
  figcaption { padding: var(--e-2) var(--e-3); font-size: var(--t-xs); color: var(--c-texto-suave); background: var(--c-abismo); } }
@media (max-width: 900px) { .kraken { grid-template-columns: 1fr; } }
</style>
