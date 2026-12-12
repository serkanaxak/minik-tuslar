import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_SETTINGS } from '../domain/settings';
import type { ProfileSettings } from '../domain/settings';
import { openStore } from './idb';
import { loadSettings, saveSettings } from './profile';
import type { KeyValueStore } from './profile';

/**
 * Ayarlar: okunana dek varsayılan. Depo hata verirse ayar o oturumda bellekte
 * kalır ve `storageFailed` olur.
 */
export function useSettings() {
  const [settings, setSettings] = useState<ProfileSettings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const [storageFailed, setStorageFailed] = useState(false);
  const store = useRef<Promise<KeyValueStore> | null>(null);
  // Yazmalar sırayla: hızlı art arda değişiklikte son seçim kalsın.
  const writes = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let alive = true;
    store.current ??= openStore();
    store.current
      .then((s) => loadSettings(s, Date.now()))
      .then((value) => {
        if (alive) setSettings(value);
      })
      .catch(() => {
        if (alive) setStorageFailed(true);
      })
      .finally(() => {
        if (alive) setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const update = useCallback((next: ProfileSettings) => {
    setSettings(next);
    const opened = store.current;
    if (!opened) return;
    writes.current = writes.current
      .then(async () => saveSettings(await opened, next, Date.now()))
      .catch(() => setStorageFailed(true));
  }, []);

  return { settings, loaded, storageFailed, update };
}
