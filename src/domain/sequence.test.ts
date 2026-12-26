import { describe, expect, it } from 'vitest';
import {
  GAP_MS,
  dotStepMs,
  dotsDurationMs,
  scheduleSequence,
  soundPlan,
  nameCallDue,
} from './sequence';

const plain = {};
const noisy = { sound: 'assets/sfx/animals/cow.mp3' };

describe('soundPlan', () => {
  it('tr ve en: tek kelime parçası', () => {
    expect(soundPlan(plain, 'tr')).toEqual([{ kind: 'word', lang: 'tr' }]);
    expect(soundPlan(plain, 'en')).toEqual([{ kind: 'word', lang: 'en' }]);
  });
  it('ikisi: önce TR, sonra EN', () => {
    expect(soundPlan(plain, 'both')).toEqual([
      { kind: 'word', lang: 'tr' },
      { kind: 'word', lang: 'en' },
    ]);
  });
  it('doğal ses varsa kelimelerden sonra', () => {
    expect(soundPlan(noisy, 'both').at(-1)).toEqual({
      kind: 'natural',
      path: noisy.sound,
    });
    expect(soundPlan(noisy, 'tr')).toHaveLength(2);
  });
});

describe('scheduleSequence', () => {
  it('parçalar arası boşlukla başlangıçlar ve bitiş', () => {
    expect(GAP_MS).toBe(300);
    expect(scheduleSequence([1000, 800, 500])).toEqual({
      startsMs: [0, 1300, 2400],
      totalMs: 2900,
    });
  });
  it('tek parçada boşluk yok', () => {
    expect(scheduleSequence([900])).toEqual({ startsMs: [0], totalMs: 900 });
  });
  it('parça yoksa süre bilinmiyor', () => {
    expect(scheduleSequence([])).toEqual({ startsMs: [], totalMs: null });
  });
});

describe('sayı öğesi (D-030)', () => {
  const three = { value: 3, sound: undefined };

  it('yalnız o sayının adı söylenir, birden sayılmaz', () => {
    expect(soundPlan(three, 'tr')).toEqual([{ kind: 'word', lang: 'tr' }]);
    expect(soundPlan(three, 'en')).toEqual([{ kind: 'word', lang: 'en' }]);
    expect(soundPlan(three, 'both')).toEqual([
      { kind: 'word', lang: 'tr' },
      { kind: 'word', lang: 'en' },
    ]);
  });

  it('yuvarlaklar aynı hızda belirir; öğe en az o kadar kalır', () => {
    expect(dotStepMs('tr')).toBe(900);
    expect(dotStepMs('both')).toBe(900);
    expect(dotStepMs('en')).toBe(1200);
    expect(dotsDurationMs(3, 'tr')).toBe(2700);
    expect(dotsDurationMs(10, 'en')).toBe(12000);
  });
});

describe('eksik parça', () => {
  it('atlanır, boşluk bırakmaz', () => {
    expect(scheduleSequence([1000, null, 500])).toEqual({
      startsMs: [0, 1300, 1300],
      totalMs: 1800,
    });
  });
});

describe('adla hitap (D-041)', () => {
  it('her 5. öğede', () => {
    for (const n of [1, 2, 3, 4, 6]) expect(nameCallDue(n)).toBe(false);
    for (const n of [5, 10, 15]) expect(nameCallDue(n)).toBe(true);
  });

  it('dizi ad + "bak!" ile başlar; dil "en" ise "Look!"', () => {
    const item = { sound: 's.mp3' };
    expect(soundPlan(item, 'both', true)).toEqual([
      { kind: 'name' },
      { kind: 'look', lang: 'tr' },
      ...soundPlan(item, 'both'),
    ]);
    expect(soundPlan(item, 'tr', true)[1]).toEqual({
      kind: 'look',
      lang: 'tr',
    });
    expect(soundPlan(item, 'en', true)[1]).toEqual({
      kind: 'look',
      lang: 'en',
    });
  });

  it('ad sesi yoksa dizi değişmez', () => {
    expect(soundPlan({}, 'both', false)).toEqual([
      { kind: 'word', lang: 'tr' },
      { kind: 'word', lang: 'en' },
    ]);
  });

  it('süre hitapla uzar', () => {
    expect(scheduleSequence([500, 600, 1000]).totalMs).toBe(2700);
    expect(scheduleSequence([1000]).totalMs).toBe(1000);
  });
});
