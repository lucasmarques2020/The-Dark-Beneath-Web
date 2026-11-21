// Acesso tipado ao manifesto público de versões (releases.json). Adicionar uma versão = editar o JSON
// (docs/ATUALIZACAO_VERSOES.md), sem tocar nos componentes.
import data from "./releases.json";
import type { Platform } from "@shared/security/protocol";

export interface ReleasePackage {
  plataforma: Platform;
  formato: string;
  arquivo?: string;
  tamanho_bytes?: number;
  sha256?: string;
  publicado: boolean;
  indisponivel?: string;
}

export interface Release {
  id: string;
  nome: string;
  etapa: string;
  head: string;
  data: string;
  canal: string;
  status: string;
  resumo: string;
  mudancas: string[];
  requisitos: string[];
  pacotes: ReleasePackage[];
}

export const releases = data.versoes as Release[];
export const currentRelease = releases.find((r) => r.id === data.atual);
export const development = data.desenvolvimento;

export const PLATFORM_LABEL: Record<Platform, string> = { "linux-x64": "Linux x86_64", "windows-x64": "Windows x64", macos: "macOS" };

export function formatBytes(bytes?: number): string {
  if (!bytes) return "";
  return `${(bytes / 1024 / 1024).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB`;
}
