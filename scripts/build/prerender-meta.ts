// Depois do `vite build`: um index.html por rota pública com o <head> próprio (título, descrição, canonical, Open
// Graph, Twitter, robots), o sitemap.xml (só páginas indexáveis) e o robots.txt. O conteúdo continua montado pelo
// Vue; o ganho é para buscadores e prévias de compartilhamento, sem servidor (deploy estático).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { OG_IMAGE, SITE_NAME, SITE_URL, pages } from "../../src/content/site.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DIST = join(ROOT, "dist");
const template = readFileSync(join(DIST, "index.html"), "utf8");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

for (const page of pages) {
  const url = SITE_URL + (page.path === "/" ? "/" : page.path);
  const head = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    `<meta name="robots" content="${page.index ? "index, follow" : "noindex, nofollow"}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:locale" content="pt_BR" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${SITE_URL}${OG_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(page.title)}" />`,
    `<meta name="twitter:description" content="${esc(page.description)}" />`,
    `<meta name="twitter:image" content="${SITE_URL}${OG_IMAGE}" />`,
  ].join("\n    ");
  const html = template.replace(/<!--meta-->[\s\S]*<!--\/meta-->/, head);
  if (html === template) throw new Error("Marcadores <!--meta--> não encontrados no index.html.");
  const target = page.path === "/" ? join(DIST, "index.html") : join(DIST, page.path.slice(1), "index.html");
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, html);
}

const today = new Date().toISOString().slice(0, 10);
const urls = pages.filter((p) => p.index).map((p) => `  <url><loc>${SITE_URL}${p.path}</loc><lastmod>${today}</lastmod></url>`);
writeFileSync(join(DIST, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
writeFileSync(join(DIST, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /acesso\nDisallow: /download\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(`pré-renderização: ${pages.length} páginas, sitemap com ${urls.length} URLs`);
