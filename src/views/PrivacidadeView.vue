<script setup lang="ts">
import PageIntro from "@/components/layout/PageIntro.vue";
</script>

<template>
  <div>
    <PageIntro eyebrow="Seus dados" title="Privacidade" />
    <section class="section">
      <div class="container prose">
        <h2>O que o site usa</h2>
        <p>Nenhum dado pessoal. O site não tem cadastro, login nem banco de dados.</p>
        <h2>A candidatura</h2>
        <p>O formulário da página de acesso antecipado fica só no seu navegador: nada do que você escreve é enviado ou guardado, e some quando você sai da página.</p>
        <h2>O WhatsApp</h2>
        <p>O botão do fim abre o WhatsApp com uma mensagem pronta para o desenvolvedor. A partir daí, a conversa segue as regras de privacidade do WhatsApp. O link do jogo, quando houver convite, é mandado por ele diretamente.</p>
        <h2>Sem rastreamento</h2>
        <p>O site não usa analytics, cookies de publicidade nem rastreamento. As fontes são servidas pelo próprio site.</p>
      </div>
    </section>
  </div>
</template>
