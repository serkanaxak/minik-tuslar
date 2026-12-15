import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../domain/settings';
import {
  isSetupDone,
  loadSettings,
  markSetupDone,
  saveSettings,
} from './profile';
import type { KeyValueStore } from './profile';

function fakeStore() {
  const data = new Map<string, unknown>();
  const store: KeyValueStore = {
    async get(name, key) {
      return data.get(`${name}/${key}`);
    },
    async put(name, value, key) {
      const k = key ?? (value as { id: string }).id;
      data.set(`${name}/${k}`, value);
    },
  };
  return { data, store };
}

describe('profil deposu', () => {
  it('ilk açılışta varsayılan profil ve app kaydı kurulur', async () => {
    const { data, store } = fakeStore();
    expect(await loadSettings(store, 7)).toEqual(DEFAULT_SETTINGS);
    expect(data.get('profiles/default')).toMatchObject({
      id: 'default',
      name: '',
      settings: DEFAULT_SETTINGS,
      createdAt: 7,
    });
    expect(data.get('app/app')).toEqual({
      activeProfileId: 'default',
      parentLock: { corner: true, secretCombo: null },
    });
  });

  it('var olan profil ezilmez, ayarlar normalleştirilir', async () => {
    const { data, store } = fakeStore();
    data.set('profiles/default', {
      id: 'default',
      createdAt: 1,
      settings: { topics: ['colors'], cooldownMs: 9000 },
    });
    expect(await loadSettings(store, 7)).toEqual({
      ...DEFAULT_SETTINGS,
      topics: ['colors'],
      cooldownMs: 3000,
    });
    expect(data.get('profiles/default')).toMatchObject({ createdAt: 1 });
  });

  it('öğrenme alanı olmayan eski profil varsayılanla tamamlanır; seçili konu yoksa mod next', async () => {
    const { data, store } = fakeStore();
    data.set('profiles/default', {
      id: 'default',
      createdAt: 1,
      settings: { mode: 'learn', topics: ['animals'] },
    });
    expect(await loadSettings(store, 7)).toEqual(DEFAULT_SETTINGS);
  });

  it('kaydetme yalnız ayarları değiştirir', async () => {
    const { data, store } = fakeStore();
    await loadSettings(store, 7);
    await saveSettings(store, { ...DEFAULT_SETTINGS, language: 'en' }, 99);
    expect(data.get('profiles/default')).toMatchObject({
      createdAt: 7,
      settings: { language: 'en' },
    });
  });

  it('setupDone yoksa kurulum gerekir; işaretlenince kalır', async () => {
    const { store } = fakeStore();
    await loadSettings(store, 7);
    expect(await isSetupDone(store)).toBe(false);
    await markSetupDone(store);
    await loadSettings(store, 8);
    expect(await isSetupDone(store)).toBe(true);
  });

  it('eski app kaydı işaretlenirken korunur', async () => {
    const { data, store } = fakeStore();
    const old = {
      activeProfileId: 'default',
      parentLock: { corner: true, secretCombo: 'x' },
    };
    data.set('app/app', old);
    await markSetupDone(store);
    expect(data.get('app/app')).toEqual({ ...old, setupDone: true });
  });
});
