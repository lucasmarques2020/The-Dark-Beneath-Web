<script setup lang="ts">
import AppButton from "@/components/ui/AppButton.vue";
</script>

<template>
  <section class="section nao-encontrado">
    <div class="container prose">
      <p class="eyebrow">Fora do mapa</p>
      <h1>Esta página afundou</h1>
      <p class="muted">O endereço não existe — ou nunca esteve em nenhum mapa.</p>
      <AppButton to="/">Voltar à praia</AppButton>
    </div>
  </section>
</template>

<style scoped>
.nao-encontrado { padding-top: calc(var(--cabecalho) + var(--e-9)); min-block-size: 70vh; }
</style>
