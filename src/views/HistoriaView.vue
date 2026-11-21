<script setup lang="ts">
// História: só o que está registrado no jogo (Bestiário, GDD). O que ainda não é canônico fica separado e marcado.
import PageIntro from "@/components/layout/PageIntro.vue";
import SectionHeading from "@/components/ui/SectionHeading.vue";
import SiteImage from "@/components/ui/SiteImage.vue";
import AppButton from "@/components/ui/AppButton.vue";

const fragments = [
  { text: "Os velhos marinheiros dizem que nasceram quando o mar engoliu a primeira cidade dos homens.", from: "Bestiário — Rondador abissal" },
  { text: "Era um polvo comum até comer o que caiu do céu na noite em que o mar ferveu.", from: "Bestiário — Kraken" },
  { text: "Algo dorme numa cidade no fundo e sonha com eles; nas tempestades, o sonho os faz andar.", from: "Bestiário — Cria das profundezas" },
  { text: "Algo foi escrito nestas ilhas antes de nós, e algo foi deixado para vigiar.", from: "Bestiário — Guardião das marés" },
  { text: "Não é ele que dorme no fundo. Ele é o que anuncia, e o anúncio é sempre o mesmo.", from: "Bestiário — Arauto dos abismos" },
];
</script>

<template>
  <div>
    <PageIntro eyebrow="História e universo" title="Some things were never meant to be found" image="galeria/vila-noite">
      Um punhado de náufragos chega a um arquipélago que não está em nenhum mapa. A comunidade é pequena, valiosa e frágil —
      e o mar em volta não está vazio.
    </PageIntro>

    <section class="section">
      <div class="container prose">
        <SectionHeading eyebrow="O que se sabe" title="Ilhas isoladas, um oceano que observa" />
        <p>As ilhas ficam longe de tudo. O que sustenta a vida está nelas: madeira, pedra, ferro e o que a mata e o mar dão de comer. O que ameaça a vida vem do mar.</p>
        <p>A civilização que os náufragos constroem depende do oceano e o teme na mesma medida. Barcos levam a outras ilhas, a recursos e a respostas; também levam para longe da praia, onde nada protege ninguém.</p>
        <p>Pelas ilhas há restos de quem passou antes: cascos abandonados na areia, manuscritos esquecidos, livros que ensinam o que ninguém da comunidade sabe. Algumas dessas páginas estão sob vigia.</p>
        <p>Conhecer é a única vantagem duradoura. Cada criatura descrita, cada habilidade aprendida, cada ilha explorada muda o que é possível — e o que se arrisca.</p>
      </div>
    </section>

    <section class="section registros">
      <div class="container">
        <SectionHeading eyebrow="Fragmentos" title="O que os registros dizem" center>
          Trechos do Bestiário do jogo. Não explicam tudo — e não deveriam.
        </SectionHeading>
        <div class="fragmentos">
          <figure v-for="f in fragments" :key="f.text" v-reveal class="fragmento">
            <blockquote>“{{ f.text }}”</blockquote>
            <figcaption>{{ f.from }}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container grade-dupla">
        <div class="prose">
          <SectionHeading eyebrow="Progressão" title="Do naufrágio ao alto-mar" />
          <p>A comunidade começa com quase nada e cresce em camadas: abrigo, estoque, produção, defesa. As pessoas aprendem com a prática; os livros ensinam o que é novo. O cais cresce mar adentro, as embarcações ficam maiores, e as expedições vão mais longe.</p>
          <p>Enquanto isso, o perigo aumenta. As tempestades ficam mais seguidas e acordam o que dorme.</p>
        </div>
        <figure class="figura">
          <SiteImage id="galeria/tempestade" alt="Captura de desenvolvimento: tempestade sobre a vila" sizes="(max-width: 900px) 92vw, 45vw" />
          <figcaption>Captura de desenvolvimento · nov. 2026</figcaption>
        </figure>
      </div>
    </section>

    <section class="section section--proposta">
      <div class="container prose">
        <p class="eyebrow">Ainda não canônico</p>
        <h2>Em aberto</h2>
        <p>O design prevê um arco maior — do naufrágio ao assentamento, das expedições ao conhecimento proibido e a uma escalada abissal — e um objetivo narrativo para a campanha. Esses pontos ainda estão em definição e não fazem parte da história oficial.</p>
        <AppButton to="/bestiario" variant="secundario">Ver o Bestiário</AppButton>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.registros { background: radial-gradient(ellipse 60% 60% at 50% 40%, rgb(36 67 74 / 0.35), transparent 70%); }
.fragmentos { display: grid; gap: var(--e-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); }
.fragmento { margin: 0; padding: var(--e-5) var(--e-6); color: var(--c-sepia); background: url("/images/textura/pergaminho-800.webp") center / cover, var(--c-papel); box-shadow: var(--sombra);
  blockquote { margin: 0 0 var(--e-3); font-family: var(--f-manuscrito); font-size: 1.25rem; line-height: 1.45; }
  figcaption { font-family: var(--f-titulo); font-size: var(--t-xs); letter-spacing: 0.12em; color: var(--c-sepia-suave); }
}
.grade-dupla { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: var(--e-7); align-items: center; }
.figura { margin: 0; figcaption { font-size: var(--t-xs); color: var(--c-texto-suave); margin-top: var(--e-2); } :deep(img) { border: 1px solid var(--c-linha); } }
.section--proposta { border-top: 1px dashed var(--c-linha-forte); }
@media (max-width: 900px) { .grade-dupla { grid-template-columns: 1fr; } }
</style>
