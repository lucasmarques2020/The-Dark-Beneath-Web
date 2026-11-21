<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { nav } from "@/content/site";

const open = ref(false);
const scrolled = ref(false);
const route = useRoute();
watch(() => route.fullPath, () => (open.value = false));
const onScroll = () => (scrolled.value = window.scrollY > 24);
onMounted(() => { onScroll(); window.addEventListener("scroll", onScroll, { passive: true }); });
onBeforeUnmount(() => window.removeEventListener("scroll", onScroll));
</script>

<template>
  <header :class="['cabecalho', { 'cabecalho--rolado': scrolled || open }]">
    <div class="container cabecalho__barra">
      <RouterLink to="/" class="logo" aria-label="The Dark Beneath — página inicial">
        <svg class="logo__marca" viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" stroke-width="1.2" />
          <path d="M20 5l3 13-3 2-3-2zM20 35l-3-13 3-2 3 2z" fill="currentColor" />
          <path d="M9 27c4 2 6-1 8-4s5-4 7-1 5 2 7-1" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
        </svg>
        <span class="logo__texto">The Dark Beneath</span>
      </RouterLink>
      <button class="cabecalho__menu" type="button" :aria-expanded="open" aria-controls="navegacao" @click="open = !open">
        <span class="sr-only">{{ open ? "Fechar menu" : "Abrir menu" }}</span>
        <span class="hamburguer" :class="{ 'hamburguer--aberto': open }" aria-hidden="true"><i /><i /><i /></span>
      </button>
      <nav id="navegacao" :class="['nav', { 'nav--aberta': open }]" aria-label="Principal">
        <ul>
          <li v-for="item in nav" :key="item.to"><RouterLink :to="item.to" class="nav__link">{{ item.label }}</RouterLink></li>
        </ul>
        <RouterLink to="/acesso" class="nav__acesso">Acesso antecipado</RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped lang="scss">
.cabecalho { position: fixed; inset: 0 0 auto; z-index: 50; transition: background var(--transicao), border-color var(--transicao); border-bottom: 1px solid transparent; }
.cabecalho--rolado { background: rgb(8 15 19 / 0.92); backdrop-filter: blur(8px); border-bottom-color: var(--c-linha); }
.cabecalho__barra { display: flex; align-items: center; gap: var(--e-5); block-size: var(--cabecalho); }
.logo { display: flex; align-items: center; gap: var(--e-3); text-decoration: none; color: var(--c-pergaminho); }
.logo__marca { inline-size: 2.1rem; color: var(--c-ouro); }
.logo__texto { font-family: var(--f-titulo); font-size: 1.05rem; letter-spacing: 0.16em; text-transform: uppercase; white-space: nowrap; }
.nav { margin-inline-start: auto; display: flex; align-items: center; gap: var(--e-5);
  ul { display: flex; gap: var(--e-4); list-style: none; margin: 0; padding: 0; }
}
.nav__link { font-family: var(--f-titulo); font-size: 0.8rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--c-texto-suave); text-decoration: none; padding-block: 0.4rem; border-bottom: 1px solid transparent;
  &:hover, &.router-link-exact-active { color: var(--c-pergaminho); border-bottom-color: var(--c-ouro); }
}
.nav__acesso { font-family: var(--f-titulo); font-size: 0.78rem; letter-spacing: 0.14em; text-transform: uppercase; text-decoration: none; padding: 0.6rem 1rem; color: var(--c-abismo);
  background: linear-gradient(180deg, #c7a970, #9c7f4c); border: 1px solid var(--c-ouro); border-radius: var(--raio); white-space: nowrap;
  &:hover { color: var(--c-abismo); background: linear-gradient(180deg, #dcc185, #ad8f57); }
}
.cabecalho__menu { display: none; margin-inline-start: auto; background: none; border: 1px solid var(--c-linha-forte); border-radius: var(--raio); inline-size: 2.9rem; block-size: 2.9rem; cursor: pointer; }
.hamburguer { display: grid; gap: 5px; justify-items: center;
  i { display: block; inline-size: 1.3rem; block-size: 1px; background: var(--c-pergaminho); transition: transform var(--transicao), opacity var(--transicao); }
}
.hamburguer--aberto i:nth-child(1) { transform: translateY(6px) rotate(45deg); }
.hamburguer--aberto i:nth-child(2) { opacity: 0; }
.hamburguer--aberto i:nth-child(3) { transform: translateY(-6px) rotate(-45deg); }
@media (max-width: 1060px) {
  .cabecalho__menu { display: grid; place-items: center; }
  .nav { position: fixed; inset: var(--cabecalho) 0 auto; flex-direction: column; align-items: stretch; gap: var(--e-4); padding: var(--e-5); background: rgb(8 15 19 / 0.98); border-bottom: 1px solid var(--c-linha); transform: translateY(-120%); visibility: hidden; transition: transform var(--transicao), visibility var(--transicao);
    ul { flex-direction: column; gap: 0; }
    .nav__link { display: block; padding: var(--e-3) 0; border-bottom: 1px solid var(--c-linha); }
    .nav__acesso { text-align: center; padding: var(--e-4); }
  }
  .nav--aberta { transform: none; visibility: visible; }
}
</style>
