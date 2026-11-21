// Chamadas às Netlify Functions (mesma origem). Nenhuma URL privada no front-end: o link vem só da função de download,
// depois da prova de posse.
import type { Platform } from "@shared/security/protocol";
import { signChallenge, type BrowserIdentity } from "./identity";

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function post<T>(path: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
    });
  } catch {
    throw new ApiError(0, "Sem conexão com o servidor do site.");
  }
  const data = (await response.json().catch(() => ({}))) as { ok?: boolean; erro?: string } & T;
  if (!response.ok || data.ok !== true) throw new ApiError(response.status, data.erro ?? "O servidor recusou o pedido.");
  return data;
}

export interface ServerStatus {
  licenca: { id: string; nome: string; permissoes: string[]; inicio: number; expira: number };
}

export const fetchStatus = (license: string) => post<ServerStatus>("/api/access/status", { license });

/** Desafio → assinatura com a chave do navegador → link autorizado (o arquivo é baixado do Google Drive). */
export async function requestDownload(license: string, identity: BrowserIdentity, release: string, platform: Platform): Promise<string> {
  const action = "download";
  const { desafio } = await post<{ desafio: string; expira: number }>("/api/access/challenge", { license, release, platform, action });
  const signature = await signChallenge(identity, desafio);
  const { url } = await post<{ url: string }>("/api/access/download", { license, release, platform, action, challenge: desafio, signature });
  return url;
}
