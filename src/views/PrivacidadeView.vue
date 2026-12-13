<script setup lang="ts">
import PageIntro from "@/components/layout/PageIntro.vue";
</script>

<template>
  <div>
    <PageIntro eyebrow="Seus dados" title="Privacidade" />
    <section class="section">
      <div class="container prose">
        <h2>O que o site usa</h2>
        <p>Só o que você escrever na candidatura ao acesso antecipado. O site não tem cadastro nem login.</p>
        <h2>A candidatura</h2>
        <p>Ao enviar a candidatura, o que você escreveu (nome ou apelido, e-mail e as respostas) é recebido pelo serviço de formulários do Netlify, que hospeda o site, e encaminhado por e-mail ao desenvolvedor. O e-mail serve só para liberar o acesso à pasta do jogo no Google Drive. Nada disso é publicado nem usado para outra coisa. Para pedir que seja apagado, fale com o desenvolvedor.</p>
        <h2>O WhatsApp</h2>
        <p>O botão do fim abre o WhatsApp com uma mensagem pronta para o desenvolvedor. A partir daí, a conversa segue as regras de privacidade do WhatsApp. O link do jogo, quando houver convite, é mandado por ele diretamente.</p>
        <h2>Sem rastreamento</h2>
        <p>O site não usa analytics, cookies de publicidade nem rastreamento. As fontes são servidas pelo próprio site.</p>
      </div>
    </section>
  </div>
</template>
