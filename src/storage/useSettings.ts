import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_SETTINGS } from '../domain/settings';
import type { ProfileSettings } from '../domain/settings';
import { openStore } from './idb';
import {
  isHowToSeen,
  isSettingsLocked,
  loadSettings,
  markHowToSeen,
  saveSettings,
} from './profile';
import type { KeyValueStore } from './profile';

/**
 * Ayarlar: okunana dek varsayılan. Depo hata verirse ayar o oturumda bellekte
 * kalır ve `storageFailed` olur.
 */
export function useSettings() {
  const [settings, setSettings] = useState<ProfileSettings>(DEFAULT_SETTINGS);
  const [howToSeen, setHowToSeen] = useState(false);
  const [settingsLocked, setSettingsLocked] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [storageFailed, setStorageFailed] = useState(false);
  const store = useRef<Promise<KeyValueStore> | null>(null);
  // Yazmalar sırayla: hızlı art arda değişiklikte son seçim kalsın.
  const writes = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let alive = true;
    store.current ??= openStore();
    store.current
      .then(async (s) => {
        const value = await loadSettings(s, Date.now());
        const seen = await isHowToSeen(s);
        const locked = await isSettingsLocked(s);
        if (!alive) return;
        setSettings(value);
        setHowToSeen(seen);
        setSettingsLocked(locked);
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

  const write = useCallback((save: (s: KeyValueStore) => Promise<void>) => {
    const opened = store.current;
    if (!opened) return;
    writes.current = writes.current
      .then(async () => save(await opened))
      .catch(() => setStorageFailed(true));
  }, []);

  const update = useCallback(
    (next: ProfileSettings) => {
      setSettings(next);
      write((s) => saveSettings(s, next, Date.now()));
    },
    [write],
  );

  const markSeen = useCallback(() => {
    setHowToSeen(true);
    setSettingsLocked(true);
    write(markHowToSeen);
  }, [write]);

  return {
    settings,
    howToSeen,
    settingsLocked,
    loaded,
    storageFailed,
    update,
    markSeen,
  };
}
