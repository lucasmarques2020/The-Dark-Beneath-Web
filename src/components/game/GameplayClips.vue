<script setup lang="ts">
import { clips, CLIP_STAGE } from "@/content/clips";
import LoopVideo from "../ui/LoopVideo.vue";
import StatusBadge from "../ui/StatusBadge.vue";

withDefaults(defineProps<{ limit?: number }>(), { limit: 99 });
</script>

<template>
  <div>
    <ul class="clipes">
      <li v-for="clip in clips.slice(0, limit)" :key="clip.id" v-reveal class="clipe">
        <LoopVideo :src="`/videos/${clip.id}.mp4`" :poster="`clipes/${clip.id}`" :label="clip.title" />
        <div class="clipe__texto">
          <h3>{{ clip.title }}</h3>
          <p class="muted">{{ clip.text }}</p>
          <p class="clipe__meta"><StatusBadge :status="clip.status" /><span v-if="clip.speed">{{ clip.speed }}</span><span v-if="clip.stage">gravado na {{ clip.stage }}</span></p>
        </div>
      </li>
    </ul>
    <p class="muted nota">{{ CLIP_STAGE }}, exceto onde indicado. Clipes sem som, gravados no próprio jogo; a aparência ainda muda a cada etapa.</p>
  </div>
</template>

<style scoped lang="scss">
.clipes { list-style: none; padding: 0; margin: 0; display: grid; gap: var(--e-5); grid-template-columns: repeat(auto-fill, minmax(min(100%, 21rem), 1fr)); }
.clipe { border: 1px solid var(--c-linha); background: rgb(16 35 44 / 0.45); display: flex; flex-direction: column; }
.clipe__texto { padding: var(--e-4) var(--e-5) var(--e-5); h3 { font-size: 1.1rem; margin-bottom: var(--e-2); } p { margin: 0 0 var(--e-3); font-size: var(--t-sm); } }
.clipe__meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--e-3); font-size: var(--t-xs) !important; color: var(--c-texto-suave); }
.nota { font-size: var(--t-sm); margin-top: var(--e-5); }
</style>
