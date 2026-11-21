<script setup lang="ts">
import SiteImage from "../ui/SiteImage.vue";
import StatusBadge from "../ui/StatusBadge.vue";
import AppButton from "../ui/AppButton.vue";
</script>

<template>
  <div class="kraken">
    <div class="kraken__arte" v-reveal>
      <SiteImage id="bestiario/kraken" alt="Ilustração a tinta do Kraken, do Bestiário do jogo" sizes="(max-width: 900px) 92vw, 50vw" fit="contain" />
    </div>
    <div class="kraken__texto" v-reveal>
      <p class="eyebrow">A maior ameaça</p>
      <h2>O Kraken</h2>
      <p class="lead">Só a tempestade o acorda. Ele sobe até a costa e tateia a areia à procura de calor. Nunca sai da água — quem se afasta da praia sobrevive.</p>
      <p>O corpo fica longe, no mar aberto; os braços chegam à vila. Na calmaria ele às vezes ronda um barco, ou passa só como uma sombra sob a superfície. Na tempestade, quem está no mar vira alvo.</p>
      <ul class="kraken__fatos">
        <li><strong>Escala.</strong> Um corpo colossal submerso, braços que emergem por todo o entorno e uma boca que abre um redemoinho no mar.</li>
        <li><strong>Defesa.</strong> As torres e os arpões respondem aos braços expostos — o corpo continua fora de alcance. <StatusBadge status="implementado" /></li>
        <li><strong>Corpo vivo.</strong> Esqueleto de 20 ossos e seis animações feitas à mão: respirar, contrair, emergir, submergir, recuar e ameaçar (cinco ligadas ao jogo). <StatusBadge status="implementado" /></li>
      </ul>
      <AppButton to="/bestiario" variant="secundario">Abrir o Bestiário</AppButton>
    </div>
  </div>
</template>

<style scoped lang="scss">
.kraken { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: var(--e-7); align-items: center; }
.kraken__arte { position: relative;
  &::before { content: ""; position: absolute; inset: 8% 10%; background: radial-gradient(circle, rgb(111 179 169 / 0.18), transparent 70%); filter: blur(30px); }
  :deep(img) { position: relative; filter: invert(1) sepia(0.4) brightness(0.85) contrast(1.05); mix-blend-mode: screen; opacity: 0.9; }
}
.kraken__fatos { list-style: none; padding: 0; display: grid; gap: var(--e-3); margin: var(--e-5) 0 var(--e-6);
  li { padding-left: var(--e-4); border-left: 1px solid var(--c-ouro); }
  :deep(.status) { margin-left: var(--e-2); vertical-align: middle; }
}
@media (max-width: 900px) { .kraken { grid-template-columns: 1fr; } }
</style>
