// IndexedDB mínimo (sem dependências): uma base, duas "gavetas" (identidade do navegador e licença ativada).
// A chave privada do navegador é guardada como CryptoKey NÃO exportável (o IndexedDB clona o objeto, não os bytes).

const DB_NAME = "tdb-acesso";
const DB_VERSION = 1;
export type StoreName = "identidade" | "licenca";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("Este navegador não oferece IndexedDB."));
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      for (const store of ["identidade", "licenca"]) if (!db.objectStoreNames.contains(store)) db.createObjectStore(store);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Falha ao abrir o IndexedDB."));
  });
}

async function run<T>(store: StoreName, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(store, mode);
      const req = fn(tx.objectStore(store));
      req.onsuccess = () => resolve(req.result as T);
      req.onerror = () => reject(req.error ?? new Error("Falha no IndexedDB."));
    });
  } finally {
    db.close();
  }
}

export const idbGet = <T>(store: StoreName, key: string) => run<T | undefined>(store, "readonly", (s) => s.get(key));
export const idbSet = (store: StoreName, key: string, value: unknown) => run<IDBValidKey>(store, "readwrite", (s) => s.put(value, key));
export const idbDelete = (store: StoreName, key: string) => run<undefined>(store, "readwrite", (s) => s.delete(key));
