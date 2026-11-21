// Estado do acesso antecipado NESTE navegador: identidade (chave), licença ativada e a conferência local dela.
// Não existe "isAuthenticated = true": a licença é reconferida (assinatura, validade, chave) a cada carga, e quem
// decide o download é o servidor (prova de posse).
import { computed, reactive } from "vue";
import { cryptoAvailable, createIdentity, forgetIdentity, loadIdentity, type BrowserIdentity } from "@/services/identity";
import { checkLicense, issuerConfigured, loadStoredLicense, removeStoredLicense, storeLicense, type LicenseCheck } from "@/services/license";

const state = reactive({
  ready: false,
  supported: true,
  identity: undefined as BrowserIdentity | undefined,
  license: null as LicenseCheck | null,
  error: "",
});

async function refresh(): Promise<void> {
  state.supported = cryptoAvailable();
  if (!state.supported) {
    state.ready = true;
    return;
  }
  try {
    state.identity = await loadIdentity();
    const stored = await loadStoredLicense();
    state.license = stored ? await checkLicense(stored.code, state.identity) : null;
  } catch (e) {
    state.error = (e as Error).message;
  } finally {
    state.ready = true;
  }
}

let started = false;

export function useAccess() {
  if (!started && typeof window !== "undefined") {
    started = true;
    void refresh();
  }
  return {
    state,
    configured: issuerConfigured(),
    hasValidLicense: computed(() => state.license?.state === "valida"),
    refresh,
    async request(name: string, email: string) {
      state.identity = await createIdentity(name, email);
      state.license = null;
      return state.identity;
    },
    async activate(code: string): Promise<LicenseCheck> {
      const result = await checkLicense(code, state.identity);
      if (result.state === "valida") {
        await storeLicense(code);
        state.license = result;
      }
      return result;
    },
    async removeLicense() {
      await removeStoredLicense();
      state.license = null;
    },
    async forget() {
      await forgetIdentity();
      state.identity = undefined;
      state.license = null;
    },
  };
}
