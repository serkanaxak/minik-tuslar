import { describe, expect, it } from 'vitest';
import { LEVELS } from '../content/levels';
import { fakeStore } from './fakeStore';
import { loadSettings, saveName } from './profile';
import { clearProgress, loadPassed, resumeLevel, savePassed } from './progress';

const [b1, b2] = [LEVELS[0]!, LEVELS[1]!];
const start = async (store: Parameters<typeof loadPassed>[0]) =>
  resumeLevel(await loadPassed(store)).id;

describe('bölüm ilerlemesi (D-072)', () => {
  it('boş kayıtta B1, kısmi kayıtta ilk geçilmemiş, hepsi geçildiyse B5', async () => {
    const { data, store } = fakeStore();
    expect(await start(store)).toBe('b1');
    await savePassed(store, b1, 5);
    expect(data.get('progress/default,b1')).toEqual({
      profileId: 'default',
      levelId: 'b1',
      completedAt: 5,
      bestCorrect: 5,
    });
    expect(await start(store)).toBe('b2');
    for (const level of LEVELS) await savePassed(store, level, 6);
    expect(await start(store)).toBe('b5');
  });

  it('bozuk ya da okunamayan kayıt geçilmemiş sayılır', async () => {
    const { data, store } = fakeStore();
    await savePassed(store, b2, 1);
    for (const broken of ['x', null, 3, {}, { completedAt: 'dün' }]) {
      data.set('progress/default,b1', broken);
      expect(await start(store)).toBe('b1');
    }
    data.set('progress/default,b1', { completedAt: 1, bestCorrect: 'çok' });
    await savePassed(store, b1, 2);
    expect(data.get('progress/default,b1')).toMatchObject({ bestCorrect: 5 });
    const failing = { ...store, get: () => Promise.reject(new Error('x')) };
    expect(await start(failing)).toBe('b1');
  });

  it('silme yalnız ilerlemeyi siler', async () => {
    const { data, store } = fakeStore();
    await loadSettings(store, 7);
    await saveName(store, 'Ada', 8);
    await savePassed(store, b1, 9);
    await savePassed(store, b2, 9);
    const profile = data.get('profiles/default');
    await clearProgress(store);
    expect(await start(store)).toBe('b1');
    expect([...data.keys()].sort()).toEqual(['app/app', 'profiles/default']);
    expect(data.get('profiles/default')).toEqual(profile);
  });
});
