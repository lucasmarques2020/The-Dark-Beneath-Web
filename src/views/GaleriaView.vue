<script setup lang="ts">
import { ref } from "vue";
import PageIntro from "@/components/layout/PageIntro.vue";
import SiteImage from "@/components/ui/SiteImage.vue";
import ImageLightbox from "@/components/ui/ImageLightbox.vue";
import { gallery } from "@/content/gallery";
import GameplayClips from "@/components/game/GameplayClips.vue";
import SectionHeading from "@/components/ui/SectionHeading.vue";

const open = ref<number | null>(null);
const kinds: Record<string, string> = { captura: "Captura", ilustracao: "Ilustração", render: "Arte do menu" };
</script>

<template>
  <div>
    <PageIntro eyebrow="Galeria" title="Imagens e clipes do jogo" image="galeria/vila">
      Capturas e clipes gravados no próprio jogo, no código mais recente (etapa 32M.4), e as ilustrações do Bestiário.
    </PageIntro>
    <section id="clipes" class="section">
      <div class="container">
        <SectionHeading eyebrow="Em movimento" title="Clipes" />
        <GameplayClips />
      </div>
    </section>
    <section class="section">
      <div class="container">
        <ul class="galeria">
          <li v-for="(item, i) in gallery" :key="item.key">
            <button type="button" class="galeria__item" :aria-label="`Ampliar: ${item.title}`" @click="open = i">
              <SiteImage :id="item.key" :alt="item.title" sizes="(max-width: 700px) 92vw, 30vw" :fit="item.kind === 'captura' ? 'cover' : 'contain'" />
              <span class="galeria__legenda"><strong>{{ item.title }}</strong><span>{{ kinds[item.kind] }} · {{ item.stage }}</span></span>
            </button>
          </li>
        </ul>
        <div class="espaco">
          <h2>Em breve</h2>
          <p class="muted">Espaço reservado para o trailer, novas construções e a vegetação profissional quando forem integradas.</p>
        </div>
      </div>
    </section>
    <ImageLightbox v-model:index="open" :items="gallery" />
  </div>
</template>

<style scoped lang="scss">
.galeria { list-style: none; padding: 0; margin: 0; display: grid; gap: var(--e-4); grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr)); }
.galeria__item { display: block; inline-size: 100%; padding: 0; border: 1px solid var(--c-linha); background: var(--c-oceano); cursor: zoom-in; text-align: left; color: inherit; position: relative; overflow: hidden;
  :deep(img) { aspect-ratio: 16 / 10; block-size: auto; transition: transform 600ms ease; }
  &:hover :deep(img) { transform: scale(1.03); }
}
.galeria__legenda { display: grid; gap: 0.15rem; padding: var(--e-3) var(--e-4); font-size: var(--t-sm); background: var(--c-abismo);
  span { font-size: var(--t-xs); color: var(--c-texto-suave); } strong { font-family: var(--f-titulo); font-weight: 400; letter-spacing: 0.06em; color: var(--c-pergaminho); } }
.espaco { margin-top: var(--e-8); padding: var(--e-6); border: 1px dashed var(--c-linha-forte); h2 { font-size: 1.2rem; } }
</style>
