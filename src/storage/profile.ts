import { DEFAULT_SETTINGS, normalizeSettings } from '../domain/settings';
import type { ProfileSettings } from '../domain/settings';

export type StoreName =
  'profiles' | 'progress' | 'customLevels' | 'recordings' | 'app';

export interface KeyValueStore {
  /** Dizi anahtar: bileşik anahtarlı depolar (`recordings`). */
  get(store: StoreName, key: string | string[]): Promise<unknown>;
  /** Depodaki bütün kayıtlar, anahtar sırasıyla. */
  getAll(store: StoreName): Promise<unknown[]>;
  /** `key` yalnız anahtarı kayıt dışında olan `app` deposunda verilir. */
  put(store: StoreName, value: unknown, key?: string): Promise<void>;
  delete(store: StoreName, key: string | string[]): Promise<void>;
}

/** F4'e kadar tek profil. */
export const PROFILE_ID = 'default';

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

function defaultApp() {
  return {
    activeProfileId: PROFILE_ID,
    parentLock: { corner: true, secretCombo: null },
  };
}

/** İlk oyun bu cihazda başladı mı ("Nasıl oynanır" görüldü, D-040). */
export async function isHowToSeen(store: KeyValueStore): Promise<boolean> {
  const app = (await store.get('app', 'app')) as
    { howToSeen?: unknown } | undefined;
  return app?.howToSeen === true;
}

/**
 * Başlat ekranındaki ayarlar kilit sorusu ister mi: ilk oyun başladıysa ya da
 * cihaz eski kurulumu bitirdiyse (`setupDone`, yalnız bu karar için okunur).
 */
export async function isSettingsLocked(store: KeyValueStore): Promise<boolean> {
  const app = (await store.get('app', 'app')) as
    { setupDone?: unknown } | undefined;
  return app?.setupDone === true || (await isHowToSeen(store));
}

export async function markHowToSeen(store: KeyValueStore): Promise<void> {
  const app = (await store.get('app', 'app')) as object | undefined;
  await store.put('app', { ...(app ?? defaultApp()), howToSeen: true }, 'app');
}

/** Profil ve app kaydı yoksa kurar; saklanan ayarı normalleştirip döner. */
export async function loadSettings(
  store: KeyValueStore,
  now: number,
): Promise<ProfileSettings> {
  if (!(await store.get('app', 'app'))) {
    await store.put('app', defaultApp(), 'app');
  }
  const profile = (await store.get('profiles', PROFILE_ID)) as
    { settings?: unknown } | undefined;
  if (!profile) await store.put('profiles', defaultProfile(now));
  return normalizeSettings(profile?.settings);
}

/** Profil yazmaları sırayla: oku-değiştir-yaz birbirini ezmesin. */
let profileWrites: Promise<unknown> = Promise.resolve();

function patchProfile(
  store: KeyValueStore,
  patch: object,
  now: number,
): Promise<void> {
  const next = profileWrites.then(async () => {
    const profile = (await store.get('profiles', PROFILE_ID)) as
      object | undefined;
    await store.put('profiles', {
      ...(profile ?? defaultProfile(now)),
      ...patch,
    });
  });
  profileWrites = next.catch(() => {});
  return next;
}

export function saveSettings(
  store: KeyValueStore,
  settings: ProfileSettings,
  now: number,
): Promise<void> {
  return patchProfile(store, { settings }, now);
}

/** Rehber kimliği (D-073); geçerliliği `guideById` belirler. */
export async function loadCompanion(store: KeyValueStore): Promise<string> {
  const profile = (await store.get('profiles', PROFILE_ID)) as
    { companion?: unknown } | undefined;
  return typeof profile?.companion === 'string' ? profile.companion : '';
}

export function saveCompanion(
  store: KeyValueStore,
  companion: string,
  now: number,
): Promise<void> {
  return patchProfile(store, { companion }, now);
}

type NameListener = (name: string) => void;
const nameListeners = new Set<NameListener>();
/** Eski bir okuma, sonradan yazılan adı ezmesin. */
let nameVersion = 0;

/** Çocuğun adı yalnız cihazda durur. */
export function saveName(
  store: KeyValueStore,
  name: string,
  now: number,
): Promise<void> {
  nameVersion++;
  for (const listener of nameListeners) listener(name);
  return patchProfile(store, { name }, now);
}

export async function loadName(store: KeyValueStore): Promise<string> {
  const profile = (await store.get('profiles', PROFILE_ID)) as
    { name?: unknown } | undefined;
  return typeof profile?.name === 'string' ? profile.name : '';
}

/**
 * Adı şimdi ve her yazımda bildirir (okunamazsa boş); dönen işlev aboneliği
 * bitirir.
 */
export function watchName(
  open: () => Promise<KeyValueStore>,
  listener: NameListener,
): () => void {
  nameListeners.add(listener);
  const seen = nameVersion;
  const first = (name: string) => {
    if (seen === nameVersion && nameListeners.has(listener)) listener(name);
  };
  open()
    .then(loadName)
    .then(first, () => first(''));
  return () => {
    nameListeners.delete(listener);
  };
}
