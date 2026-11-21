<script setup lang="ts">
import OrnamentRule from "./OrnamentRule.vue";
withDefaults(defineProps<{ eyebrow?: string; title: string; level?: 1 | 2 | 3; center?: boolean }>(), { level: 2, center: false });
</script>

<template>
  <header :class="['section-heading', { 'section-heading--center': center }]">
    <p v-if="eyebrow" class="eyebrow">{{ eyebrow }}</p>
    <component :is="`h${level}`" class="section-heading__title">{{ title }}</component>
    <OrnamentRule />
    <div v-if="$slots.default" class="section-heading__lead lead"><slot /></div>
  </header>
</template>

<style scoped lang="scss">
.section-heading { margin-bottom: var(--e-7); }
.section-heading--center { text-align: center; :deep(.ornament) { margin-inline: auto; } .section-heading__lead { margin-inline: auto; } }
.section-heading__title { margin-bottom: var(--e-3); }
.section-heading__lead { margin-top: var(--e-4); }
</style>
