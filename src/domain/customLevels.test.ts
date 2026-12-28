import { describe, expect, it } from 'vitest';
import {
  draftErrors,
  MAX_LEVEL_GOAL,
  MAX_LEVEL_KEYS,
  MAX_LEVEL_NAME,
  newLevelId,
  normalizeCustomLevels,
  orderKeys,
  toCustomLevel,
} from './customLevels';

const record = {
  id: 'custom-000000001',
  profileId: null,
  name: 'Oklar',
  topic: 'vehicles',
  keys: ['ArrowLeft', 'ArrowRight'],
  goal: 3,
};
const draft = { name: 'Oklar', topic: 'animals', keys: ['Space'], goal: '5' };

describe('özel bölüm formu', () => {
  it('geçerli taslakta hata yok', () => {
    expect(draftErrors(draft)).toEqual({});
  });

  it('adsız ve uzun ad kaydedilemez', () => {
    expect(draftErrors({ ...draft, name: '  ' }).name).toBe('empty');
    const long = 'a'.repeat(MAX_LEVEL_NAME + 1);
    expect(draftErrors({ ...draft, name: long }).name).toBe('long');
  });

  it('tuşsuz, fazla tuşlu ve bilinmeyen tuşlu bölüm kaydedilemez', () => {
    expect(draftErrors({ ...draft, keys: [] }).keys).toBe('empty');
    const many = ['Space', 'Enter', 'KeyA', 'KeyB', 'KeyC'];
    expect(many).toHaveLength(MAX_LEVEL_KEYS + 1);
    expect(draftErrors({ ...draft, keys: many }).keys).toBe('many');
    for (const code of ['Tab', 'ItemLetter', 'Escape']) {
      expect(draftErrors({ ...draft, keys: [code] }).keys).toBe('empty');
    }
  });

  it.each(['', '0', '-1', '2.5', 'beş', String(MAX_LEVEL_GOAL + 1)])(
    'geçersiz sayı "%s" kaydedilemez',
    (goal) => {
      expect(draftErrors({ ...draft, goal }).goal).toBe('range');
      expect(toCustomLevel('custom-1', { ...draft, goal })).toBeNull();
    },
  );

  it('kayıt: ad kırpılır, tuşlar sabit sıraya girer ve yinelenmez', () => {
    const keys = ['KeyA', 'Digit0', 'Digit2', 'KeyA', 'Space'];
    expect(orderKeys(keys)).toEqual(['Space', 'Digit2', 'Digit0', 'KeyA']);
    expect(
      toCustomLevel('custom-1', { ...draft, name: ' Ada ', keys, goal: '20' }),
    ).toEqual({
      id: 'custom-1',
      name: 'Ada',
      topic: 'animals',
      keys: ['Space', 'Digit2', 'Digit0', 'KeyA'],
      goal: 20,
    });
  });
});

describe('saklanan özel bölümler', () => {
  it('bozuk ya da bir profile ait kayıt atlanır', () => {
    const broken = [
      null,
      'x',
      {},
      { ...record, id: 'b1' },
      { ...record, id: 3 },
      { ...record, profileId: 'default' },
      { ...record, name: '' },
      { ...record, topic: 'letters' },
      { ...record, keys: 'Space' },
      { ...record, keys: [] },
      { ...record, keys: ['Tab'] },
      { ...record, keys: ['Space', 'Tab'] },
      { ...record, keys: ['KeyA', 'KeyB', 'KeyC', 'KeyD', 'KeyE'] },
      { ...record, goal: 0 },
      { ...record, goal: 2.5 },
      { ...record, goal: '3' },
    ];
    expect(normalizeCustomLevels(broken)).toEqual([]);
  });

  it('eklenme sırasıyla (kimlik) dizilir', () => {
    const later = { ...record, id: 'custom-000000002' };
    const { profileId, ...level } = record;
    expect(profileId).toBeNull();
    expect(normalizeCustomLevels([later, record])).toEqual([
      level,
      { ...level, id: later.id },
    ]);
  });

  it('yeni kimlik saat geri gitse de öncekilerden sonra sıralanır', () => {
    const first = newLevelId(1000, []);
    const second = newLevelId(1000, [first]);
    const third = newLevelId(5, [second, first]);
    expect([third, second, first].sort()).toEqual([first, second, third]);
    expect(newLevelId(1_800_000_000_000, [third]) > third).toBe(true);
  });
});
