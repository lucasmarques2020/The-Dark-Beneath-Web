<script setup lang="ts">
import PageIntro from "@/components/layout/PageIntro.vue";
</script>

<template>
  <div>
    <PageIntro eyebrow="Seus dados" title="Privacidade" />
    <section class="section">
      <div class="container prose">
        <h2>O que o site usa</h2>
        <p>Nenhum dado pessoal. O código de solicitação leva só uma chave pública criada no seu navegador e um identificador aleatório: nada de nome, e-mail ou dado do computador.</p>
        <h2>Onde fica</h2>
        <p>No seu navegador (IndexedDB): a solicitação, uma chave criptográfica criada ali mesmo (que não sai do navegador) e, depois, a licença ativada. O site não envia a solicitação a ninguém: você a envia ao desenvolvedor pelo canal que preferir (por exemplo, numa conversa particular), junto com o e-mail que usa no Google Drive.</p>
        <h2>Quem recebe</h2>
        <p>O desenvolvedor recebe manualmente o código que você enviar, aprova (ou não) e emite uma licença assinada, com validade. A licença também não leva dados pessoais. Ele guarda, só no computador dele, um registro das licenças emitidas (com uma anotação de quem pediu, o e-mail do Drive, a validade e a situação), que não é publicado.</p>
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
