import { describe, expect, it } from 'vitest';
import {
  GAP_MS,
  countDurationMs,
  countStepMs,
  scheduleSequence,
  soundPlan,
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

describe('sayma', () => {
  const three = { value: 3 };
  const count = (lang: 'tr' | 'en', id: string) => ({
    kind: 'count',
    lang,
    id,
    slotMs: countStepMs(lang),
  });

  it('adım ~800 ms ya da daha yavaş; en uzun sayı kelimesi sığar', () => {
    expect(countStepMs('tr')).toBe(900);
    expect(countStepMs('both')).toBe(900);
    expect(countStepMs('en')).toBe(1200);
    expect(countDurationMs(3, 'tr')).toBe(2700);
    expect(countDurationMs(10, 'en')).toBe(12000);
  });

  it('tek dilde yalnız sayılır', () => {
    expect(soundPlan(three, 'tr')).toEqual([
      count('tr', 'one'),
      count('tr', 'two'),
      count('tr', 'three'),
    ]);
    expect(soundPlan(three, 'en').map((p) => p.kind)).toEqual([
      'count',
      'count',
      'count',
    ]);
  });

  it('ikisi: TR sayılır, sonda EN sayı kelimesi', () => {
    expect(soundPlan(three, 'both')).toEqual([
      count('tr', 'one'),
      count('tr', 'two'),
      count('tr', 'three'),
      { kind: 'word', lang: 'en' },
    ]);
  });

  it('ikisi: EN kelime son sayıdan 300 ms sonra başlar (D-021)', () => {
    expect(scheduleSequence([500, 800, 400, 700], [900, 900, 900])).toEqual({
      startsMs: [0, 900, 1800, 2500],
      totalMs: 3200,
    });
  });

  it('adımlı parçalar sabit aralıkla', () => {
    expect(scheduleSequence([500, 800, 600, 700], [900, 900, 900])).toEqual({
      startsMs: [0, 900, 1800, 2700],
      totalMs: 3400,
    });
  });

  it('adımlı parça eksikse sonrakiler kaymaz', () => {
    expect(scheduleSequence([500, null, 600], [900, 900, 900])).toEqual({
      startsMs: [0, 900, 1800],
      totalMs: 2400,
    });
  });

  it('adımsız eksik parça atlanır', () => {
    expect(scheduleSequence([1000, null, 500])).toEqual({
      startsMs: [0, 1300, 1300],
      totalMs: 1800,
    });
  });
});
