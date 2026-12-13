<script setup lang="ts">
// Pedido de acesso "solene": a candidatura vai para o Netlify Forms (formulário "candidatura", modelo estático em
// index.html), que avisa o desenvolvedor por e-mail (configurado no painel do Netlify, nunca no código). No fim, um
// botão abre o WhatsApp dele com uma mensagem pronta. O link do jogo é mandado depois, individualmente, por ele.
import { computed, nextTick, ref } from "vue";
import PageIntro from "@/components/layout/PageIntro.vue";
import AppButton from "@/components/ui/AppButton.vue";
import { WHATSAPP_URL } from "@/content/site";

const MIN_MOTIVO = 40;
const nome = ref("");
// Pedido da pessoa (2026-12-13): o e-mail da conta Google para liberar a pasta do Drive com o jogo.
const email = ref("");
const motivo = ref("");
const kraken = ref("");
const funcao = ref("");
const bugs = ref(false);
const devorado = ref(false);
const enviado = ref(false);
const final = ref<HTMLElement | null>(null);
const erro = ref("");
const enviando = ref(false);
const entregue = ref(false);
const faltam = computed(() => Math.max(0, MIN_MOTIVO - motivo.value.trim().length));

const SOBREVIVENCIA = ["Menos de um minuto", "O suficiente para gritar", "Até o barco afundar", "Eu sou o Kraken"];
const FUNCOES = ["Lenhador incansável", "Pescador de desculpas", "Construtor de muralhas tortas", "Quem só observa e dá palpite"];

async function enviar() {
  erro.value = "";
  if (faltam.value > 0) {
    erro.value = `O motivo ainda está curto: faltam ${faltam.value} caracteres.`;
    document.getElementById("motivo")?.focus();
    return;
  }
  enviando.value = true;
  try {
    const corpo = new URLSearchParams({
      "form-name": "candidatura", "bot-field": "", nome: nome.value.trim(), email: email.value.trim(), motivo: motivo.value.trim(), kraken: kraken.value,
      funcao: funcao.value, bugs: bugs.value ? "sim" : "não", devorado: devorado.value ? "sim" : "não",
    });
    const resposta = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: corpo.toString() });
    entregue.value = resposta.ok;
  } catch {
    entregue.value = false;
  } finally {
    enviando.value = false;
  }
  enviado.value = true;
  await nextTick();
  final.value?.focus();
}
</script>

<template>
  <div>
    <PageIntro eyebrow="Acesso antecipado privado" title="Candidatura à tripulação" image="galeria/menu">
      O jogo está em desenvolvimento e é testado por um grupo de amigos convidados. É gratuito. Antes de embarcar,
      convença o capitão de que você merece um lugar no barco.
    </PageIntro>
    <section class="section">
      <div class="container estreito">
        <form v-if="!enviado" class="painel formulario" @submit.prevent="enviar">
          <h2>Ficha de embarque</h2>

          <label class="rotulo" for="nome">Nome ou apelido</label>
          <input id="nome" v-model="nome" class="campo" autocomplete="nickname" required maxlength="60" />

          <label class="rotulo" for="email">E-mail (conta Google) para receber o acesso</label>
          <input id="email" v-model="email" class="campo" type="email" autocomplete="email" required maxlength="120" aria-describedby="email-dica" />
          <p id="email-dica" class="muted dica">É por ele que o capitão libera a pasta do jogo no Google Drive. Use o e-mail da sua conta Google.</p>

          <label class="rotulo" for="motivo">Por que você merece jogar The Dark Beneath?</label>
          <textarea id="motivo" v-model="motivo" class="campo" rows="5" required :minlength="MIN_MOTIVO" maxlength="1500" aria-describedby="motivo-dica" />
          <p id="motivo-dica" class="muted dica">
            {{ faltam > 0 ? `Capriche: faltam ${faltam} caracteres para o capitão sequer ler.` : "O capitão está quase convencido." }}
          </p>

          <label class="rotulo" for="kraken">Quanto tempo você sobrevive a um Kraken?</label>
          <select id="kraken" v-model="kraken" class="campo" required>
            <option value="" disabled>Escolha com honestidade</option>
            <option v-for="opcao in SOBREVIVENCIA" :key="opcao">{{ opcao }}</option>
          </select>

          <fieldset class="grupo">
            <legend class="rotulo">Qual seria a sua função na vila?</legend>
            <label v-for="opcao in FUNCOES" :key="opcao" class="opcao">
              <input v-model="funcao" type="radio" name="funcao" :value="opcao" required />
              {{ opcao }}
            </label>
          </fieldset>

          <fieldset class="grupo">
            <legend class="rotulo">Juramentos</legend>
            <label class="opcao">
              <input v-model="bugs" type="checkbox" required />
              Juro solenemente reportar os bugs (e não só reclamar deles).
            </label>
            <label class="opcao">
              <input v-model="devorado" type="checkbox" required />
              Aceito ser devorado em nome da ciência.
            </label>
          </fieldset>

          <p v-if="erro" class="erro" role="alert">{{ erro }}</p>
          <div class="acoes">
            <AppButton type="submit" :disabled="enviando">{{ enviando ? "Enviando ao capitão…" : "Enviar candidatura" }}</AppButton>
          </div>
        </form>

        <div v-else ref="final" class="painel final" tabindex="-1" aria-live="polite">
          <p class="eyebrow">Candidatura recebida pelo abismo</p>
          <h2>Muito bem{{ nome.trim() ? `, ${nome.trim()}` : "" }}.</h2>
          <p class="frase">“Se teve paciência para preencher isso e chegar até aqui, vai ter paciência para jogar.”</p>
          <p>Agora fale direto com o capitão:</p>
          <div class="acoes">
            <AppButton :href="WHATSAPP_URL" target="_blank" rel="noopener noreferrer">Chamar no WhatsApp</AppButton>
          </div>
          <p v-if="entregue" class="muted dica">Sua candidatura chegou ao capitão. Ele vai ler. Infelizmente.</p>
          <p v-else class="muted dica">A candidatura não chegou ao capitão (falha no envio), mas o WhatsApp continua funcionando.</p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/styles/painel";
.estreito { max-inline-size: 44rem; }
.formulario h2 { margin-bottom: var(--e-2); }
.grupo { border: 0; padding: 0; margin: var(--e-5) 0 0; }
.opcao { display: flex; align-items: flex-start; gap: var(--e-3); margin: var(--e-2) 0; cursor: pointer;
  input { margin-top: 0.35em; accent-color: var(--c-ouro); inline-size: 1.05rem; block-size: 1.05rem; flex: none; }
}
textarea.campo { resize: vertical; }
.final { text-align: center; outline: none;
  .acoes { justify-content: center; }
}
.frase { font-family: var(--f-titulo); font-size: var(--t-lg); color: var(--c-pergaminho); line-height: 1.4; margin: var(--e-5) auto; max-inline-size: 32rem; }
</style>
