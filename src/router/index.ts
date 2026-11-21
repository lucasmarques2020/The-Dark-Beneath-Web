import { createRouter, createWebHistory } from "vue-router";
import HomeView from "@/views/HomeView.vue";
import { applySeo } from "@/composables/useSeo";

// Rotas carregadas sob demanda (code splitting), menos a inicial.
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: HomeView },
    { path: "/historia", component: () => import("@/views/HistoriaView.vue") },
    { path: "/gameplay", component: () => import("@/views/GameplayView.vue") },
    { path: "/bestiario", component: () => import("@/views/BestiarioView.vue") },
    { path: "/galeria", component: () => import("@/views/GaleriaView.vue") },
    { path: "/diario", component: () => import("@/views/DiarioView.vue") },
    { path: "/diario/:slug", component: () => import("@/views/DiarioPostView.vue"), props: true },
    { path: "/faq", component: () => import("@/views/FaqView.vue") },
    { path: "/creditos", component: () => import("@/views/CreditosView.vue") },
    { path: "/privacidade", component: () => import("@/views/PrivacidadeView.vue") },
    { path: "/acesso", component: () => import("@/views/AcessoView.vue") },
    { path: "/download", component: () => import("@/views/DownloadView.vue") },
    { path: "/:pathMatch(.*)*", component: () => import("@/views/NaoEncontradoView.vue") },
  ],
  scrollBehavior(to, _from, saved) {
    if (saved) return saved;
    if (to.hash) return { el: to.hash, top: 80 };
    return { top: 0 };
  },
});

router.afterEach((to) => applySeo(to.path));

export default router;
