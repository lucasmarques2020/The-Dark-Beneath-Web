<script setup lang="ts">
// Download para quem tem licença válida NESTE navegador. O botão só existe para pacotes publicados e permitidos pela
// licença; o link vem da função de download depois da prova de posse (nunca está no código do site).
import { computed, onMounted, ref } from "vue";
import { permissionFor, type Platform } from "@shared/security/protocol";
import { useAccess } from "@/composables/useAccess";
import { ApiError, fetchStatus, requestDownload } from "@/services/api";
import { PLATFORM_LABEL, development, formatBytes, releases, type ReleasePackage } from "@/content/releases";
import AppButton from "../ui/AppButton.vue";

const { state } = useAccess();
const claims = computed(() => (state.license?.state === "valida" ? state.license.claims : null));
const code = computed(() => (state.license?.state === "valida" ? state.license.code : ""));
const server = ref<"conferindo" | "ok" | "erro">("conferindo");
const serverMessage = ref("");
const busy = ref("");
const error = ref("");

const date = (s: number) => new Date(s * 1000).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
const daysLeft = computed(() => (claims.value ? Math.max(0, Math.ceil((claims.value.exp * 1000 - Date.now()) / 86400000)) : 0));

onMounted(async () => {
  if (!code.value) return;
  try {
    await fetchStatus(code.value);
    server.value = "ok";
  } catch (e) {
    server.value = "erro";
    serverMessage.value = e instanceof ApiError ? e.message : "Não foi possível conferir a licença no servidor.";
  }
});

function allowed(pkg: ReleasePackage): boolean {
  return pkg.publicado && !!claims.value?.perms.includes(permissionFor(pkg.plataforma));
}
function reason(pkg: ReleasePackage): string {
  if (!pkg.publicado) return pkg.indisponivel ?? "Aguardando liberação";
  if (!claims.value?.perms.includes(permissionFor(pkg.plataforma))) return "Fora da sua licença";
  return "";
}
async function download(release: string, platform: Platform) {
  if (!state.identity || !code.value) return;
  error.value = "";
  busy.value = `${release}/${platform}`;
  try {
    const url = await requestDownload(code.value, state.identity, release, platform);
    window.location.assign(url);
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : "Não foi possível obter o link.";
  } finally {
    busy.value = "";
  }
}
</script>

<template>
  <div v-if="claims" class="download">
    <section class="painel estado" aria-labelledby="titulo-licenca">
      <h2 id="titulo-licenca">Sua licença</h2>
      <dl>
        <dt>Licença</dt><dd>{{ claims.jti.slice(0, 8) }}</dd>
        <dt>Situação</dt>
        <dd>
          <span v-if="server === 'conferindo'">Conferindo no servidor…</span>
          <span v-else-if="server === 'ok'">Válida (conferida no servidor)</span>
          <span v-else class="erro">{{ serverMessage }}</span>
        </dd>
        <dt>Validade</dt><dd>até {{ date(claims.exp) }} ({{ daysLeft }} dia{{ daysLeft === 1 ? "" : "s" }})</dd>
        <dt>Plataformas</dt><dd>{{ claims.perms.map((p) => PLATFORM_LABEL[p.replace("download:", "") as Platform] ?? p).join(", ") }}</dd>
      </dl>
    </section>

    <section v-for="release in releases" :key="release.id" class="versao" :aria-labelledby="`versao-${release.id}`">
      <header>
        <p class="eyebrow">Etapa {{ release.etapa }} · {{ release.data }} · commit {{ release.head }}</p>
        <h2 :id="`versao-${release.id}`">{{ release.nome }}</h2>
        <p class="muted">{{ release.resumo }}</p>
      </header>
      <ul class="pacotes">
        <li v-for="pkg in release.pacotes" :key="pkg.plataforma" class="pacote">
          <div>
            <p class="pacote__plataforma">{{ PLATFORM_LABEL[pkg.plataforma] }} · {{ pkg.formato }}</p>
            <p v-if="pkg.arquivo" class="pacote__arquivo">{{ pkg.arquivo }} <span v-if="pkg.tamanho_bytes">({{ formatBytes(pkg.tamanho_bytes) }})</span></p>
            <p v-if="pkg.sha256" class="pacote__hash"><span>SHA-256</span> <code>{{ pkg.sha256 }}</code></p>
          </div>
          <AppButton v-if="allowed(pkg)" :disabled="!!busy || server === 'erro'" @click="download(release.id, pkg.plataforma)">
            {{ busy === `${release.id}/${pkg.plataforma}` ? "Autorizando…" : "Baixar" }}
          </AppButton>
          <span v-else class="pacote__indisponivel">{{ reason(pkg) }}</span>
        </li>
      </ul>
      <p v-if="error" class="erro" role="alert">{{ error }}</p>
      <details class="detalhes">
        <summary>Novidades, requisitos e instalação</summary>
        <h3>Novidades</h3>
        <ul><li v-for="m in release.mudancas" :key="m">{{ m }}</li></ul>
        <h3>Requisitos</h3>
        <ul><li v-for="r in release.requisitos" :key="r">{{ r }}</li></ul>
        <h3>Instalação (Linux)</h3>
        <ol>
          <li>O botão abre o arquivo no Google Drive, que só aceita o e-mail aprovado. Entre com ele.</li>
          <li>Confira o arquivo: <code>sha256sum {{ release.pacotes[0]?.arquivo }}</code> deve mostrar o SHA-256 acima.</li>
          <li>Dê permissão de execução: <code>chmod +x {{ release.pacotes[0]?.arquivo }}</code></li>
          <li>Execute: <code>./{{ release.pacotes[0]?.arquivo }}</code> (alguns sistemas pedem o suporte a FUSE).</li>
        </ol>
      </details>
    </section>
    <p class="muted nota">Desenvolvimento em andamento: etapa {{ development.etapa }} ({{ development.data }}). {{ development.nota }}</p>
  </div>
</template>

<style scoped lang="scss">
@use "./painel.scss";
.download { display: grid; gap: var(--e-6); }
.estado dl { display: grid; grid-template-columns: max-content 1fr; gap: var(--e-2) var(--e-5); margin: 0;
  dt { font-family: var(--f-titulo); font-size: var(--t-xs); letter-spacing: 0.14em; text-transform: uppercase; color: var(--c-ouro); padding-top: 0.2rem; } dd { margin: 0; }
}
.versao { border-top: 1px solid var(--c-linha-forte); padding-top: var(--e-6); }
.pacotes { list-style: none; padding: 0; margin: var(--e-5) 0; display: grid; gap: 1px; background: var(--c-linha); border: 1px solid var(--c-linha); }
.pacote { display: flex; justify-content: space-between; align-items: center; gap: var(--e-4); padding: var(--e-4) var(--e-5); background: var(--c-abismo); flex-wrap: wrap;
  p { margin: 0; }
}
.pacote__plataforma { font-family: var(--f-titulo); letter-spacing: 0.08em; color: var(--c-pergaminho); }
.pacote__arquivo { font-size: var(--t-sm); color: var(--c-texto-suave); }
.pacote__hash { font-size: var(--t-xs); color: var(--c-texto-suave); word-break: break-all; span { color: var(--c-ouro); margin-right: 0.4em; } }
.pacote__indisponivel { font-family: var(--f-titulo); font-size: var(--t-xs); letter-spacing: 0.14em; text-transform: uppercase; color: var(--c-cinza); }
code { font-family: ui-monospace, "DejaVu Sans Mono", monospace; font-size: 0.85em; }
.detalhes { margin-top: var(--e-4); summary { cursor: pointer; font-family: var(--f-titulo); letter-spacing: 0.08em; color: var(--c-ouro-claro); } h3 { font-size: 1rem; margin-top: var(--e-5); } }
.nota { font-size: var(--t-sm); }
@media (max-width: 600px) { .estado dl { grid-template-columns: 1fr; } }
</style>
