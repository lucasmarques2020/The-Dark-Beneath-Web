<script setup lang="ts">
// Ativação: código TDB-LIC-… colado ou arquivo .tdblicense. A conferência é local (assinatura do desenvolvedor,
// validade, permissões e a chave DESTE navegador); o servidor confere tudo de novo antes de qualquer download.
import { ref } from "vue";
import { RouterLink } from "vue-router";
import { useAccess } from "@/composables/useAccess";
import AppButton from "../ui/AppButton.vue";

const { state, activate, configured } = useAccess();
const code = ref("");
const busy = ref(false);
const message = ref<{ ok: boolean; text: string } | null>(null);

async function submit() {
  message.value = null;
  busy.value = true;
  try {
    const result = await activate(code.value);
    message.value = result.state === "valida"
      ? { ok: true, text: `Licença ativada para ${result.claims.name}.` }
      : { ok: false, text: result.reason };
  } finally {
    busy.value = false;
  }
}
async function readFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;
  if (file.size > 8192) {
    message.value = { ok: false, text: "Arquivo grande demais para ser uma licença." };
    return;
  }
  code.value = (await file.text()).trim();
}
</script>

<template>
  <section class="painel" aria-labelledby="titulo-ativar">
    <h2 id="titulo-ativar">2. Ativar uma licença recebida</h2>
    <p v-if="!configured" class="alerta">O portal ainda não foi configurado pelo desenvolvedor. As licenças poderão ser ativadas quando ele publicar a chave pública.</p>
    <p v-if="!state.identity" class="muted">Primeiro gere uma solicitação neste navegador: a licença é emitida para a chave dele.</p>
    <form class="formulario" @submit.prevent="submit">
      <label class="rotulo" for="licenca">Código da licença (TDB-LIC-…)</label>
      <textarea id="licenca" v-model="code" class="codigo" rows="5" spellcheck="false" autocomplete="off" />
      <label class="rotulo" for="arquivo-licenca">Ou importe o arquivo .tdblicense</label>
      <input id="arquivo-licenca" class="campo" type="file" accept=".tdblicense,.txt,text/plain" @change="readFile" />
      <p v-if="message" :class="message.ok ? 'sucesso' : 'erro'" role="status">{{ message.text }}</p>
      <div class="acoes">
        <AppButton type="submit" :disabled="busy || !code.trim() || !configured">{{ busy ? "Conferindo…" : "Ativar licença" }}</AppButton>
        <AppButton v-if="message?.ok" to="/download" variant="secundario">Ir para o download</AppButton>
      </div>
    </form>
    <p class="muted dica">Trocou de navegador, de perfil ou apagou os dados do site? A chave antiga não existe mais aqui: gere uma nova solicitação. Veja as <RouterLink to="/faq">perguntas frequentes</RouterLink>.</p>
  </section>
</template>

<style scoped lang="scss" src="./painel.scss"></style>
