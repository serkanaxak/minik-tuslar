import { describe, expect, it } from 'vitest';
import { LEVELS } from '../content/levels';
import type { CustomLevel } from '../domain/customLevels';
import {
  deleteCustomLevel,
  loadCustomLevels,
  saveCustomLevel,
} from './customLevels';
import { fakeStore } from './fakeStore';
import { clearProgress, loadPassed, resumeLevel, savePassed } from './progress';

const level = (id: string): CustomLevel => ({
  id,
  name: id,
  topic: 'colors',
  keys: ['Space'],
  goal: 2,
});
const a = level('custom-000000001');
const b = level('custom-000000002');

describe('özel bölüm deposu', () => {
  it('profileId null ile yazar; hepsini sırayla, bozuğu atlayarak listeler', async () => {
    const { data, store } = fakeStore();
    await saveCustomLevel(store, b);
    await saveCustomLevel(store, a);
    data.set('customLevels/custom-000000000', { id: 'custom-000000000' });
    expect(data.get(`customLevels/${a.id}`)).toEqual({
      ...a,
      profileId: null,
    });
    expect(await loadCustomLevels(store)).toEqual([a, b]);
  });

  it('silince ilerlemesi de silinir, öbürleri kalır', async () => {
    const { store } = fakeStore();
    await saveCustomLevel(store, a);
    await saveCustomLevel(store, b);
    for (const l of [a, b, LEVELS[0]!]) await savePassed(store, l, 1);
    await deleteCustomLevel(store, a.id);
    expect(await loadCustomLevels(store)).toEqual([b]);
    const all = [...LEVELS, a, b];
    expect(await loadPassed(store, all)).toEqual(['b1', b.id]);
  });

  it('özel bölüm kaldığı yerden sürer; "Baştan başla" onu da temizler', async () => {
    const { store } = fakeStore();
    const custom = [a, b];
    await savePassed(store, a, 1);
    const resume = async () =>
      resumeLevel(await loadPassed(store, custom), custom).id;
    expect(await resume()).toBe(b.id);
    await savePassed(store, b, 1);
    expect(await resume()).toBe(b.id);
    await clearProgress(store, [...LEVELS, ...custom]);
    expect(await resume()).toBe(a.id);
  });
});
