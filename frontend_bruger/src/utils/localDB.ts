import { languages } from "../types/language.type";
import { accommodations } from "../types/accommodation.type";
import type { localSettings } from "../types/localSettings.type";

export function openSettingsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("local-settings", 1);

     request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("settings")) {
        request.result.createObjectStore("settings");
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withSettings<T>(
   mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openSettingsDb();

  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction("settings", mode);
      const request = run(transaction.objectStore("settings"));

      transaction.oncomplete = () => 
        resolve(request.result);
      
      transaction.onerror = () =>
        reject(transaction.error ?? new Error("Settings transaction failed"));
     
      transaction.onabort = () =>
        reject(transaction.error ?? new Error("Settings transaction aborted"));
    });
  } finally {
    db.close();
  }
}

function normalizeSetting(key: keyof localSettings, value: unknown) {
  if (key === "language") {
    return languages.find((item) => item.languageCode === value)?.languageCode ?? "en";
  }
  if (key === "accommodations") {
    if (!Array.isArray(value)) return [];
    return accommodations.map((item) => item.id).filter((id) => value.includes(id));
  }
  return value === true;
}

export async function getSetting<K extends keyof localSettings>(
  key: K,
): Promise<localSettings[K] | undefined> {
  const value = await withSettings("readonly", (store) => store.get(key));
  if (value === undefined) return undefined;
  return normalizeSetting(key, value) as localSettings[K];
}

export async function setSetting<K extends keyof localSettings>(
  key: K,
  value: localSettings[K],
): Promise<void> {
  await withSettings("readwrite", (store) => store.put(normalizeSetting(key, value), key));
}

export async function settingsValid(): Promise<boolean> {
  const language = await getSetting("language");
  const accommodations = await getSetting("accommodations");
  const introCompleted = await getSetting("introCompleted");

return (
   language !== undefined &&
   accommodations !== undefined &&
   introCompleted === true
  );
}
