<script setup lang="ts">
import { STATUS_HINT, STATUS_LABEL, type DevStatus } from "@/types/content";
defineProps<{ status: DevStatus }>();
</script>

<template>
  <span :class="['status', `status--${status}`]" :title="STATUS_HINT[status]">{{ STATUS_LABEL[status] }}</span>
</template>

<style scoped lang="scss">
.status {
  display: inline-flex; align-items: center; gap: 0.4em;
  font-family: var(--f-titulo); font-size: 0.7rem; letter-spacing: 0.14em; text-transform: uppercase;
  padding: 0.25em 0.65em; border: 1px solid currentColor; border-radius: var(--raio); white-space: nowrap;
  &::before { content: ""; inline-size: 0.45em; block-size: 0.45em; background: currentColor; transform: rotate(45deg); }
}
.status--disponivel { color: var(--c-ouro); }
.status--implementado { color: var(--c-bio); }
.status--em-desenvolvimento { color: var(--c-ouro-claro); opacity: 0.85; }
.status--planejado { color: var(--c-cinza); }
</style>
