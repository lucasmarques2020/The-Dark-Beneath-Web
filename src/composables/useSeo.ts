// <head> por rota: título, descrição, canonical, Open Graph, Twitter e robots (noindex nas páginas privadas — o que
// NÃO é segurança). A pré-renderização (scripts/build/prerender-meta.ts) grava o mesmo no HTML estático.
import { OG_IMAGE, SITE_NAME, SITE_URL, metaFor } from "@/content/site";

function setMeta(attr: "name" | "property", key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}

export function applySeo(path: string, override?: { title?: string; description?: string }) {
  const meta = metaFor(path);
  const title = override?.title ?? meta.title;
  const description = override?.description ?? meta.description;
  document.title = title;
  setMeta("name", "description", description);
  setMeta("name", "robots", meta.index ? "index, follow" : "noindex, nofollow");
  setMeta("property", "og:title", title);
  setMeta("property", "og:description", description);
  setMeta("property", "og:url", SITE_URL + path);
  setMeta("property", "og:image", SITE_URL + OG_IMAGE);
  setMeta("property", "og:site_name", SITE_NAME);
  setMeta("name", "twitter:title", title);
  setMeta("name", "twitter:description", description);
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }
  canonical.href = SITE_URL + path;
}
