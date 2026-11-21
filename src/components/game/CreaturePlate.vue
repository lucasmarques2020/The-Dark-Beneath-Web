<script setup lang="ts">
// Prancha do Bestiário: pergaminho, ilustração a tinta do jogo, registro em letra de manuscrito.
// Silhueta = registro incompleto (nada além do nome e da silhueta). Pontos fracos nunca aparecem.
import type { Creature } from "@/types/content";
import SiteImage from "../ui/SiteImage.vue";

defineProps<{ creature: Creature; compact?: boolean }>();
</script>

<template>
  <article :class="['prancha', { 'prancha--silhueta': creature.knowledge === 'silhueta', 'prancha--compacta': compact }]">
    <div class="prancha__figura">
      <SiteImage
        v-if="creature.image"
        :id="creature.knowledge === 'silhueta' ? `bestiario/${creature.image}_silhueta` : `bestiario/${creature.image}`"
        :alt="creature.knowledge === 'silhueta' ? `Silhueta de uma criatura ainda não registrada` : `Ilustração a tinta: ${creature.name}`"
        sizes="(max-width: 700px) 90vw, 30vw"
        fit="contain"
      />
      <div v-else class="prancha__sem-imagem" role="img" :aria-label="`${creature.name}: ilustração indisponível`">
        <span>Ilustração<br />indisponível</span>
      </div>
    </div>
    <div class="prancha__texto">
      <p class="prancha__habitat">{{ creature.habitat }} · {{ creature.when }}</p>
      <h3 class="prancha__nome">{{ creature.knowledge === "silhueta" ? "???" : creature.name }}</h3>
      <template v-if="creature.knowledge === 'revelada'">
        <p class="prancha__registro"><span class="prancha__rotulo">Comportamento.</span> {{ creature.behavior }}</p>
        <p v-if="!compact" class="prancha__registro"><span class="prancha__rotulo">Origem.</span> {{ creature.lore }}</p>
        <p class="prancha__lacuna">Ponto fraco: <em>a descobrir no jogo.</em></p>
      </template>
      <p v-else class="prancha__registro">Registro incompleto. Algumas páginas do Bestiário só se completam com o que se encontra no mar.</p>
      <p v-if="creature.credit && !compact" class="prancha__credito">{{ creature.credit }}</p>
    </div>
  </article>
</template>

<style scoped lang="scss">
.prancha { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: var(--e-5); padding: var(--e-6);
  color: var(--c-sepia); background: url("/images/textura/pergaminho-800.webp") center / cover, var(--c-papel);
  box-shadow: var(--sombra), inset 0 0 60px rgb(58 42 27 / 0.35); border: 1px solid #9c8459; position: relative;
}
.prancha--compacta { grid-template-columns: 1fr; padding: var(--e-5); }
.prancha__figura { display: grid; place-items: center; :deep(img) { mix-blend-mode: multiply; max-block-size: 22rem; } }
.prancha--silhueta .prancha__figura :deep(img) { opacity: 0.85; }
.prancha__sem-imagem { aspect-ratio: 4 / 3; inline-size: 100%; display: grid; place-items: center; border: 1px dashed rgb(58 42 27 / 0.4); font-family: var(--f-manuscrito); text-align: center; color: var(--c-sepia-suave); }
.prancha__habitat { font-family: var(--f-titulo); font-size: 0.7rem; letter-spacing: 0.18em; text-transform: uppercase; color: var(--c-sepia-suave); margin-bottom: var(--e-2); }
.prancha__nome { font-family: var(--f-manuscrito); font-size: 2rem; color: var(--c-sepia); margin-bottom: var(--e-3); letter-spacing: 0; }
.prancha__registro { font-family: var(--f-manuscrito); font-size: 1.12rem; line-height: 1.5; }
.prancha__rotulo { font-style: italic; color: #7a2f22; }
.prancha__lacuna { font-family: var(--f-manuscrito); color: var(--c-sepia-suave); border-top: 1px solid rgb(58 42 27 / 0.25); padding-top: var(--e-2); }
.prancha__credito { font-size: var(--t-xs); color: var(--c-sepia-suave); margin: 0; }
@media (max-width: 760px) { .prancha { grid-template-columns: 1fr; } }
</style>
