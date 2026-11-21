<template>
  <svg class="compass" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
    <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" stroke-width="0.8" />
    <circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" stroke-width="0.5" stroke-dasharray="1 3" />
    <path d="M60 8L66 54 60 60 54 54Z M60 112L54 66 60 60 66 66Z M8 60L54 54 60 60 54 66Z M112 60L66 66 60 60 66 54Z" fill="currentColor" opacity="0.85" />
    <path d="M60 24L63 57 60 60 57 57Z M60 96L57 63 60 60 63 63Z M24 60L57 57 60 60 57 63Z M96 60L63 63 60 60 63 57Z" fill="currentColor" opacity="0.45" transform="rotate(45 60 60)" />
    <text x="60" y="6" text-anchor="middle" font-size="7" fill="currentColor" font-family="Cinzel, serif">N</text>
  </svg>
</template>

<style scoped>
.compass { color: var(--c-ouro); }
</style>
