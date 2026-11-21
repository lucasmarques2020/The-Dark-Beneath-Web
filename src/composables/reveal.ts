// v-reveal: a seção entra suave ao aparecer na tela (IntersectionObserver). Movimento reduzido ou sem suporte:
// aparece direto (base.scss).
import type { Directive } from "vue";

let observer: IntersectionObserver | null = null;

function getObserver(): IntersectionObserver | null {
  if (typeof IntersectionObserver === "undefined") return null;
  observer ??= new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer?.unobserve(entry.target);
      }
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  return observer;
}

export const vReveal: Directive<HTMLElement> = {
  mounted(el) {
    const io = getObserver();
    if (!io || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.classList.add("reveal");
    io.observe(el);
  },
  unmounted(el) {
    observer?.unobserve(el);
  },
};
