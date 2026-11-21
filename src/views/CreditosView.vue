<script setup lang="ts">
import PageIntro from "@/components/layout/PageIntro.vue";
import { credits, ownMaterials } from "@/content/credits";
</script>

<template>
  <div>
    <PageIntro eyebrow="Atribuições" title="Créditos">Materiais de terceiros usados neste site, com autores e licenças.</PageIntro>
    <section class="section">
      <div class="container">
        <table class="creditos">
          <thead><tr><th scope="col">Material</th><th scope="col">Autor</th><th scope="col">Licença</th><th scope="col">Observação</th></tr></thead>
          <tbody>
            <tr v-for="c in credits" :key="c.what">
              <td>{{ c.what }}</td>
              <td><a :href="c.url" rel="noopener noreferrer" target="_blank">{{ c.who }}</a></td>
              <td>{{ c.license }}</td>
              <td class="muted">{{ c.note }}</td>
            </tr>
          </tbody>
        </table>
        <h2>Materiais do projeto</h2>
        <ul><li v-for="m in ownMaterials" :key="m">{{ m }}</li></ul>
        <p class="muted">O jogo traz a lista completa dos créditos dele junto com cada versão.</p>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.creditos { inline-size: 100%; border-collapse: collapse; margin-bottom: var(--e-7); font-size: var(--t-sm);
  th { text-align: left; font-family: var(--f-titulo); font-weight: 400; font-size: var(--t-xs); letter-spacing: 0.14em; text-transform: uppercase; color: var(--c-ouro); }
  th, td { padding: var(--e-3); border-bottom: 1px solid var(--c-linha); vertical-align: top; }
}
@media (max-width: 700px) { .creditos thead { display: none; } .creditos tr { display: grid; padding-block: var(--e-3); border-bottom: 1px solid var(--c-linha); } .creditos td { border: 0; padding: 0.15rem 0; } }
</style>
