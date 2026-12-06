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

export function getSetting<K extends keyof localSettings>(
  key: K,
): Promise<localSettings[K] | undefined> {
  return withSettings("readonly", (store) => store.get(key));
}

export async function setSetting<K extends keyof localSettings>(
  key: K,
  value: localSettings[K],
): Promise<void> {
  await withSettings("readwrite", (store) => store.put(value, key));
}

export async function setCheckboxSetting(
  id: string,
  checked: boolean,
): Promise<void> {
  const current = await getSetting("accommodations");

  await setSetting("accommodations", {
    ...current,
    [id]: checked,
  });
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
