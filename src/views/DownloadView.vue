<script setup lang="ts">
import PageIntro from "@/components/layout/PageIntro.vue";
import DownloadPanel from "@/components/access/DownloadPanel.vue";
import AppButton from "@/components/ui/AppButton.vue";
import { useAccess } from "@/composables/useAccess";

const { state, hasValidLicense } = useAccess();
</script>

<template>
  <div>
    <PageIntro eyebrow="Acesso antecipado" title="Download" />
    <section class="section">
      <div class="container">
        <p v-if="!state.ready" class="muted">Conferindo a licença deste navegador…</p>
        <DownloadPanel v-else-if="hasValidLicense" />
        <div v-else class="sem-acesso">
          <h2>É preciso uma licença válida neste navegador</h2>
          <p class="muted" v-if="state.license?.state === 'erro'">{{ state.license.reason }}</p>
          <p class="muted" v-else>Solicite acesso ou ative uma licença recebida. O download só é liberado depois que o servidor confere a licença e a chave deste navegador.</p>
          <AppButton to="/acesso">Solicitar ou ativar acesso</AppButton>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.sem-acesso { max-inline-size: var(--largura-texto); padding: var(--e-6); border: 1px solid var(--c-linha); h2 { font-size: 1.3rem; } }
</style>
