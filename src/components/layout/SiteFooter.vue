<script setup lang="ts">
import { RouterLink } from "vue-router";
import releases from "@/content/releases.json";
</script>

<template>
  <footer class="rodape">
    <div class="container rodape__grade">
      <div>
        <RouterLink to="/" class="rodape__logo" aria-label="The Dark Beneath — página inicial">
          <img src="/images/marca/logo-320.webp" srcset="/images/marca/logo-160.webp 160w, /images/marca/logo-320.webp 320w" sizes="144px" width="320" height="275" alt="" loading="lazy" />
        </RouterLink>
        <p class="muted">Projeto independente em desenvolvimento. Acesso antecipado privado, gratuito e por convite.</p>
      </div>
      <nav aria-label="Rodapé">
        <ul>
          <li><RouterLink to="/historia">História</RouterLink></li>
          <li><RouterLink to="/gameplay">Gameplay</RouterLink></li>
          <li><RouterLink to="/bestiario">Bestiário</RouterLink></li>
          <li><RouterLink to="/galeria">Galeria</RouterLink></li>
          <li><RouterLink to="/diario">Diário de desenvolvimento</RouterLink></li>
        </ul>
        <ul>
          <li><RouterLink to="/acesso">Acesso antecipado</RouterLink></li>
          <li><RouterLink to="/download">Download</RouterLink></li>
          <li><RouterLink to="/faq">Perguntas frequentes</RouterLink></li>
          <li><RouterLink to="/creditos">Créditos</RouterLink></li>
          <li><RouterLink to="/privacidade">Privacidade</RouterLink></li>
        </ul>
      </nav>
    </div>
    <p class="container rodape__nota muted">
      Versão de teste mais recente: {{ releases.versoes[0]?.etapa }}. Desenvolvimento em andamento: etapa {{ releases.desenvolvimento.etapa }}.
      Sem rastreamento, sem cookies de publicidade.
    </p>
  </footer>
</template>

<style scoped lang="scss">
.rodape { border-top: 1px solid var(--c-linha); background: linear-gradient(180deg, var(--c-abismo), #050a0d); padding-block: var(--e-8) var(--e-6); }
.rodape__grade { display: grid; gap: var(--e-6); grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); align-items: start;
  nav { display: grid; grid-template-columns: 1fr 1fr; gap: var(--e-5); }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--e-2); }
  a { color: var(--c-texto-suave); text-decoration: none; font-size: var(--t-sm); &:hover { color: var(--c-pergaminho); } }
}
.rodape__logo { display: inline-block; margin-bottom: var(--e-3);
  img { inline-size: 9rem; block-size: auto; filter: drop-shadow(0 4px 12px rgb(0 0 0 / 0.6)); }
}
.rodape__nota { margin-top: var(--e-6); font-size: var(--t-xs); }
@media (max-width: 720px) { .rodape__grade { grid-template-columns: 1fr; } }
</style>
