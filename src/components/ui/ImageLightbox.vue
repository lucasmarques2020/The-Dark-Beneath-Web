<script setup lang="ts">
// Lightbox acessível: <dialog> nativo (foco preso e Esc), setas do teclado, imagem carregada só ao abrir.
import { nextTick, ref, watch } from "vue";
import SiteImage from "./SiteImage.vue";

export interface LightboxItem { key: string; title: string; caption: string; stage: string }
const props = defineProps<{ items: LightboxItem[]; index: number | null }>();
const emit = defineEmits<{ (e: "update:index", v: number | null): void }>();
const dialog = ref<HTMLDialogElement | null>(null);

watch(() => props.index, async (i) => {
  await nextTick();
  if (!dialog.value) return;
  if (i === null && dialog.value.open) dialog.value.close();
  if (i !== null && !dialog.value.open) dialog.value.showModal();
});

function go(step: number) {
  if (props.index === null) return;
  emit("update:index", (props.index + step + props.items.length) % props.items.length);
}
function onKey(event: KeyboardEvent) {
  if (event.key === "ArrowRight") go(1);
  if (event.key === "ArrowLeft") go(-1);
}
</script>

<template>
  <dialog ref="dialog" class="lightbox" aria-label="Imagem ampliada" @close="emit('update:index', null)" @keydown="onKey" @click.self="emit('update:index', null)">
    <figure v-if="index !== null && items[index]" class="lightbox__figura">
      <SiteImage :id="items[index]!.key" :alt="items[index]!.title" sizes="90vw" fit="contain" eager />
      <figcaption>
        <strong>{{ items[index]!.title }}</strong> — {{ items[index]!.caption }}
        <span class="lightbox__etapa">{{ items[index]!.stage }}</span>
      </figcaption>
    </figure>
    <div class="lightbox__controles">
      <button type="button" aria-label="Imagem anterior" @click="go(-1)">‹</button>
      <span aria-live="polite">{{ (index ?? 0) + 1 }} / {{ items.length }}</span>
      <button type="button" aria-label="Próxima imagem" @click="go(1)">›</button>
      <button type="button" class="lightbox__fechar" aria-label="Fechar" @click="emit('update:index', null)">×</button>
    </div>
  </dialog>
</template>

<style scoped lang="scss">
.lightbox {
  inline-size: min(96vw, 1400px); max-block-size: 94vh; padding: var(--e-4);
  background: var(--c-abismo); color: var(--c-texto); border: 1px solid var(--c-linha-forte);
  &::backdrop { background: rgb(4 8 10 / 0.9); }
}
.lightbox__figura { margin: 0; :deep(img) { max-block-size: 74vh; } }
figcaption { margin-top: var(--e-3); font-size: var(--t-sm); color: var(--c-texto-suave); }
.lightbox__etapa { display: block; font-size: var(--t-xs); color: var(--c-ouro); margin-top: var(--e-1); }
.lightbox__controles { display: flex; align-items: center; justify-content: center; gap: var(--e-4); margin-top: var(--e-3);
  button { min-inline-size: 2.75rem; min-block-size: 2.75rem; font-size: 1.5rem; background: none; border: 1px solid var(--c-linha-forte); color: var(--c-pergaminho); cursor: pointer; border-radius: var(--raio); }
  button:hover { background: rgb(185 154 100 / 0.15); }
}
.lightbox__fechar { margin-inline-start: auto; }
</style>
