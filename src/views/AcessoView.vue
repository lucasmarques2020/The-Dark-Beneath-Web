<script setup lang="ts">
import { RouterLink } from "vue-router";
import PageIntro from "@/components/layout/PageIntro.vue";
import AccessRequest from "@/components/access/AccessRequest.vue";
import LicenseActivation from "@/components/access/LicenseActivation.vue";
import AppButton from "@/components/ui/AppButton.vue";
import { useAccess } from "@/composables/useAccess";

const { state, hasValidLicense, forget } = useAccess();
async function forgetBrowser() {
  if (window.confirm("Apagar a chave e a licença deste navegador? Para voltar a ter acesso será preciso uma nova solicitação.")) await forget();
}
</script>

<template>
  <div>
    <PageIntro eyebrow="Acesso antecipado privado" title="Entre a bordo" image="galeria/menu">
      O jogo está em desenvolvimento e é testado por um grupo de amigos convidados. É gratuito. Não há cadastro com senha:
      cada navegador gera uma solicitação, o desenvolvedor aprova à mão e envia uma licença individual.
    </PageIntro>
    <section class="section">
      <div class="container">
        <ol class="passos">
          <li><strong>Solicite.</strong> Gere o seu código aqui com um clique e envie ao desenvolvedor numa conversa particular, junto com o e-mail do seu Google Drive.</li>
          <li><strong>Aguarde.</strong> Se aprovado, ele libera o arquivo para o seu e-mail no Google Drive e devolve um código de licença.</li>
          <li><strong>Ative.</strong> Cole a licença neste mesmo navegador.</li>
          <li><strong>Baixe.</strong> Na página de download, com a licença válida.</li>
        </ol>
        <p v-if="!state.ready" class="muted">Preparando…</p>
        <p v-else-if="!state.supported" class="alerta">Este navegador não oferece o que o portal precisa (Web Crypto e IndexedDB num endereço seguro, HTTPS). Tente um navegador atualizado.</p>
        <template v-else>
          <p v-if="hasValidLicense" class="sucesso">Este navegador já tem uma licença válida. <RouterLink to="/download">Ir para o download</RouterLink>.</p>
          <div class="paineis">
            <AccessRequest />
            <LicenseActivation />
          </div>
          <div v-if="state.identity" class="esquecer">
            <AppButton variant="discreto" @click="forgetBrowser">Esquecer este navegador</AppButton>
          </div>
        </template>
        <aside class="aviso muted">
          <p><strong>Licença por navegador.</strong> A licença é presa a uma chave criada neste navegador e perfil. Trocar de navegador, de perfil, de computador ou apagar os dados do site exige uma nova solicitação. Cada dispositivo pode ter a sua licença; quem decide quantas é o desenvolvedor.</p>
          <p>Nada disso identifica você ou o seu computador: não há rastreamento nem coleta de dados de hardware. Veja a <RouterLink to="/privacidade">privacidade</RouterLink>.</p>
        </aside>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
@use "@/components/access/painel.scss";
.passos { list-style: none; counter-reset: passo; padding: 0; display: grid; gap: var(--e-4); grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); margin-bottom: var(--e-7);
  li { counter-increment: passo; padding: var(--e-4); border-top: 1px solid var(--c-ouro); font-size: var(--t-sm); color: var(--c-texto-suave);
    &::before { content: counter(passo, upper-roman); display: block; font-family: var(--f-titulo); color: var(--c-ouro); font-size: 1.4rem; margin-bottom: var(--e-2); }
    strong { color: var(--c-pergaminho); } }
}
.paineis { display: grid; gap: var(--e-6); grid-template-columns: repeat(auto-fit, minmax(min(100%, 26rem), 1fr)); align-items: start; }
.esquecer { margin-top: var(--e-4); }
.aviso { margin-top: var(--e-7); padding: var(--e-5); border: 1px solid var(--c-linha); font-size: var(--t-sm); max-inline-size: var(--largura-texto); p:last-child { margin: 0; } }
</style>
