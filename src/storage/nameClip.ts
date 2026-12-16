/**
 * Çocuğun ad sesi (D-035, D-037): kişisel veri, yalnız IndexedDB `recordings`
 * deposunda. Ağa çıkmaz, dışa aktarılmaz.
 */
import { openStore } from './idb';
import { loadName, saveName } from './profile';
import type { KeyValueStore } from './profile';

export { loadName, saveName };

const ITEM_ID = 'learn.name';
const KEY = [ITEM_ID, 'tr'];

export async function loadNameRecording(
  store: KeyValueStore,
): Promise<Blob | null> {
  const record = (await store.get('recordings', KEY)) as
    { blob?: unknown } | undefined;
  return record?.blob instanceof Blob ? record.blob : null;
}

export function saveNameRecording(
  store: KeyValueStore,
  blob: Blob,
): Promise<void> {
  return store.put('recordings', { itemId: ITEM_ID, lang: 'tr', blob });
}

export function deleteNameRecording(store: KeyValueStore): Promise<void> {
  return store.delete('recordings', KEY);
}

let opened: Promise<KeyValueStore> | null = null;
export function deviceStore(): Promise<KeyValueStore> {
  opened ??= openStore();
  return opened;
}

type Listener = (blob: Blob | null) => void;
const listeners = new Set<Listener>();
/** Eski bir okuma, sonradan yapılan kaydı/silmeyi ezmesin. */
let version = 0;

/** Ad sesini şimdi ve her değişiklikte bildirir; dönen işlev aboneliği bitirir. */
export function watchNameRecording(listener: Listener): () => void {
  listeners.add(listener);
  const seen = version;
  deviceStore()
    .then(loadNameRecording)
    .then((blob) => {
      if (seen === version && listeners.has(listener)) listener(blob);
    })
    .catch(() => {});
  return () => {
    listeners.delete(listener);
  };
}

/** `null` siler. Depo hata verirse reddeder. */
export async function changeNameRecording(blob: Blob | null): Promise<void> {
  const store = await deviceStore();
  if (blob) await saveNameRecording(store, blob);
  else await deleteNameRecording(store);
  version++;
  for (const listener of listeners) listener(blob);
}
