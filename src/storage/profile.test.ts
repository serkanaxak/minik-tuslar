import { describe, expect, it } from 'vitest';
import { fakeStore } from './fakeStore';
import { DEFAULT_SETTINGS } from '../domain/settings';
import {
  isHowToSeen,
  isSettingsLocked,
  loadCompanion,
  loadSettings,
  markHowToSeen,
  saveCompanion,
  saveName,
  saveSettings,
  watchName,
} from './profile';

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

  it('öğrenme alanı olmayan eski profil tamamlanır; mod konulardan bağımsız', async () => {
    const { data, store } = fakeStore();
    data.set('profiles/default', {
      id: 'default',
      createdAt: 1,
      settings: { mode: 'learn', topics: ['animals'] },
    });
    expect(await loadSettings(store, 7)).toEqual({
      ...DEFAULT_SETTINGS,
      mode: 'learn',
    });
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

  it('rehber kaydı adı ve ayarları korur (D-073)', async () => {
    const { data, store } = fakeStore();
    await loadSettings(store, 7);
    expect(await loadCompanion(store)).toBe('');
    await saveName(store, 'Ada', 8);
    await saveSettings(store, { ...DEFAULT_SETTINGS, language: 'en' }, 9);
    await saveCompanion(store, 'cat', 10);
    expect(await loadCompanion(store)).toBe('cat');
    expect(data.get('profiles/default')).toMatchObject({
      name: 'Ada',
      companion: 'cat',
      createdAt: 7,
      settings: { language: 'en' },
    });
  });

  it('howToSeen yoksa false; yazılınca kalır', async () => {
    const { store } = fakeStore();
    await loadSettings(store, 7);
    expect(await isHowToSeen(store)).toBe(false);
    await markHowToSeen(store);
    await loadSettings(store, 8);
    expect(await isHowToSeen(store)).toBe(true);
  });

  it('eski app kaydı (setupDone dahil) işaretlenirken korunur', async () => {
    const { data, store } = fakeStore();
    const old = {
      activeProfileId: 'default',
      parentLock: { corner: true, secretCombo: 'x' },
      setupDone: true,
    };
    data.set('app/app', old);
    expect(await isHowToSeen(store)).toBe(false);
    await markHowToSeen(store);
    expect(data.get('app/app')).toEqual({ ...old, howToSeen: true });
  });

  it('ayar kilidi: yeni cihazda kapalı; ilk oyundan ya da eski kurulumdan sonra açık', async () => {
    const { data, store } = fakeStore();
    await loadSettings(store, 7);
    expect(await isSettingsLocked(store)).toBe(false);
    await markHowToSeen(store);
    expect(await isSettingsLocked(store)).toBe(true);
    data.set('app/app', { setupDone: true });
    expect(await isSettingsLocked(store)).toBe(true);
    expect(await isHowToSeen(store)).toBe(false);
  });
});

describe('ad bildirimi (F8-E)', () => {
  const tick = () => new Promise((r) => setTimeout(r, 0));

  it('saklanan ad, sonra her yazım; abonelik biter', async () => {
    const { store } = fakeStore();
    await saveName(store, 'Ada', 1);
    const seen: string[] = [];
    const stop = watchName(
      async () => store,
      (name) => seen.push(name),
    );
    await tick();
    await saveName(store, 'Deniz', 2);
    stop();
    await saveName(store, 'Elif', 3);
    expect(seen).toEqual(['Ada', 'Deniz']);
  });

  it('süren okuma yeni adı ezmez; depo açılmazsa boş', async () => {
    const { store } = fakeStore();
    const seen: string[] = [];
    watchName(
      async () => store,
      (name) => seen.push(name),
    )();
    const stop = watchName(
      async () => store,
      (name) => seen.push(name),
    );
    await saveName(store, 'Deniz', 1);
    await tick();
    expect(seen).toEqual(['Deniz']);
    stop();
    const failed: string[] = [];
    watchName(
      () => Promise.reject(new Error('x')),
      (name) => failed.push(name),
    )();
    watchName(
      () => Promise.reject(new Error('x')),
      (name) => failed.push(name),
    );
    await tick();
    expect(failed).toEqual(['']);
  });
});
