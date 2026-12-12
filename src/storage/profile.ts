import { DEFAULT_SETTINGS, normalizeSettings } from '../domain/settings';
import type { ProfileSettings } from '../domain/settings';

export type StoreName =
  'profiles' | 'progress' | 'customLevels' | 'recordings' | 'app';

export interface KeyValueStore {
  get(store: StoreName, key: string): Promise<unknown>;
  /** `key` yalnız anahtarı kayıt dışında olan `app` deposunda verilir. */
  put(store: StoreName, value: unknown, key?: string): Promise<void>;
}

/** F4'e kadar tek profil. */
const PROFILE_ID = 'default';

function defaultProfile(now: number) {
  return {
    id: PROFILE_ID,
    name: '',
    color: '',
    companion: '',
    gender: null,
    genderAffects: 'none',
    settings: DEFAULT_SETTINGS,
    createdAt: now,
  };
}

/** Profil ve app kaydı yoksa kurar; saklanan ayarı normalleştirip döner. */
export async function loadSettings(
  store: KeyValueStore,
  now: number,
): Promise<ProfileSettings> {
  if (!(await store.get('app', 'app'))) {
    const app = {
      activeProfileId: PROFILE_ID,
      parentLock: { corner: true, secretCombo: null },
    };
    await store.put('app', app, 'app');
  }
  const profile = (await store.get('profiles', PROFILE_ID)) as
    { settings?: unknown } | undefined;
  if (!profile) await store.put('profiles', defaultProfile(now));
  return normalizeSettings(profile?.settings);
}

export async function saveSettings(
  store: KeyValueStore,
  settings: ProfileSettings,
  now: number,
): Promise<void> {
  const profile = (await store.get('profiles', PROFILE_ID)) as
    object | undefined;
  await store.put('profiles', {
    ...(profile ?? defaultProfile(now)),
    settings,
  });
}
