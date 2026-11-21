<script setup lang="ts">
import PageIntro from "@/components/layout/PageIntro.vue";
</script>

<template>
  <div>
    <PageIntro eyebrow="Seus dados" title="Privacidade" />
    <section class="section">
      <div class="container prose">
        <h2>O que o site usa</h2>
        <p>Só na página de acesso antecipado, e só se você gerar uma solicitação: um <strong>nome ou apelido</strong> e o <strong>e-mail</strong> que você usa no Google Drive. Nenhum outro dado pessoal, nenhum dado do computador.</p>
        <h2>Onde fica</h2>
        <p>No seu navegador (IndexedDB): a solicitação, uma chave criptográfica criada ali mesmo (que não sai do navegador) e, depois, a licença ativada. O site não envia a solicitação a ninguém: você a envia ao desenvolvedor pelo canal que preferir.</p>
        <h2>Quem recebe</h2>
        <p>O desenvolvedor recebe manualmente o código que você enviar, aprova (ou não) e emite uma licença assinada, com validade. Ele guarda um registro local das licenças emitidas (nome, e-mail, validade e situação), que não é publicado.</p>
        <h2>O download</h2>
        <p>Com uma licença válida, o site confere a licença no servidor e devolve o endereço do arquivo no Google Drive. O download acontece no Google Drive, que só aceita os e-mails aprovados. O servidor do site não guarda licenças completas nem endereços nos registros.</p>
        <h2>Revogação e exclusão</h2>
        <p>Para pedir a revogação da licença ou a remoção dos seus dados do registro, fale com o desenvolvedor. Para apagar o que está no seu navegador, use “Esquecer este navegador” na página de acesso ou apague os dados do site.</p>
        <h2>Sem rastreamento</h2>
        <p>O site não usa analytics, cookies de publicidade nem rastreamento. As fontes são servidas pelo próprio site.</p>
      </div>
    </section>
  </div>
</template>
