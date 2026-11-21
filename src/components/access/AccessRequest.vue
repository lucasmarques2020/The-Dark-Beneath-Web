<script setup lang="ts">
// Solicitação: nome/apelido e e-mail do Google Drive → chave do navegador → código TDB-REQ-… para enviar à mão.
// Nada é enviado a ninguém pelo site.
import { computed, ref } from "vue";
import { useAccess } from "@/composables/useAccess";
import AppButton from "../ui/AppButton.vue";

const { state, request } = useAccess();
const name = ref("");
const email = ref("");
const busy = ref(false);
const error = ref("");
const copied = ref(false);
const replacing = ref(false);
const code = computed(() => state.identity?.requestCode ?? "");

async function submit() {
  error.value = "";
  busy.value = true;
  try {
    await request(name.value, email.value);
    replacing.value = false;
  } catch (e) {
    error.value = (e as Error).message;
  } finally {
    busy.value = false;
  }
}
async function copy() {
  try {
    await navigator.clipboard.writeText(code.value);
    copied.value = true;
    setTimeout(() => (copied.value = false), 2500);
  } catch {
    error.value = "Não foi possível copiar. Selecione o código e copie manualmente.";
  }
}
function save() {
  const blob = new Blob([code.value + "\n"], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "solicitacao-the-dark-beneath.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
</script>

<template>
  <section class="painel" aria-labelledby="titulo-solicitar">
    <h2 id="titulo-solicitar">1. Solicitar acesso</h2>
    <template v-if="code && !replacing">
      <p>Este é o código de solicitação deste navegador, de <strong>{{ state.identity?.name }}</strong> ({{ state.identity?.email }}). Envie-o ao desenvolvedor pelo canal combinado.</p>
      <label class="rotulo" for="codigo-solicitacao">Código de solicitação</label>
      <textarea id="codigo-solicitacao" class="codigo" readonly rows="6" :value="code" @focus="($event.target as HTMLTextAreaElement).select()" />
      <div class="acoes">
        <AppButton @click="copy">{{ copied ? "Copiado" : "Copiar código" }}</AppButton>
        <AppButton variant="secundario" @click="save">Salvar como arquivo</AppButton>
        <AppButton variant="discreto" @click="replacing = true">Gerar outra solicitação</AppButton>
      </div>
      <ul class="avisos muted">
        <li>O código é longo porque leva a chave pública deste navegador. É normal.</li>
        <li>Ele não concede acesso nem comprova quem você é: a aprovação é feita à mão pelo desenvolvedor.</li>
        <li>A licença que você receber só funcionará <strong>neste navegador e neste perfil</strong>.</li>
      </ul>
    </template>
    <form v-else class="formulario" @submit.prevent="submit">
      <p v-if="replacing" class="alerta">Uma nova solicitação substitui a chave atual deste navegador. Uma licença já ativada aqui deixará de funcionar.</p>
      <label class="rotulo" for="nome">Nome ou apelido</label>
      <input id="nome" v-model="name" class="campo" autocomplete="nickname" required minlength="2" maxlength="60" />
      <label class="rotulo" for="email">E-mail que você usa no Google Drive</label>
      <input id="email" v-model="email" class="campo" type="email" autocomplete="email" required maxlength="254" />
      <p class="muted dica">O arquivo do jogo será compartilhado com este e-mail no Google Drive.</p>
      <p v-if="error" class="erro" role="alert">{{ error }}</p>
      <div class="acoes">
        <AppButton type="submit" :disabled="busy">{{ busy ? "Gerando…" : "Gerar solicitação" }}</AppButton>
        <AppButton v-if="replacing" variant="discreto" @click="replacing = false">Cancelar</AppButton>
      </div>
    </form>
  </section>
</template>

<style scoped lang="scss" src="./painel.scss"></style>
