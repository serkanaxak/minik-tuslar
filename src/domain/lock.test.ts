import { describe, expect, it } from 'vitest';
import {
  HOLD_MS,
  checkAnswer,
  holdElapsed,
  isHoldComplete,
  makeQuestion,
} from './lock';

describe('köşe basılı tutma', () => {
  it('2999 ms tamamlanmaz, 3000 ms tamamlanır', () => {
    expect(isHoldComplete(1000, 1000 + HOLD_MS - 1)).toBe(false);
    expect(isHoldComplete(1000, 1000 + HOLD_MS)).toBe(true);
  });
  it('bırakınca (null) sıfırlanır', () => {
    expect(holdElapsed(null, 99999)).toBe(0);
    expect(isHoldComplete(null, 99999)).toBe(false);
  });
  it('saat geriye giderse negatif olmaz', () => {
    expect(holdElapsed(500, 100)).toBe(0);
  });
});

describe('soru üretimi', () => {
  it('sayılar her zaman 2-9 aralığında', () => {
    for (const r of [0, 0.0001, 0.49, 0.5, 0.999, 0.9999999]) {
      const q = makeQuestion(() => r);
      for (const n of [q.a, q.b]) {
        expect(n).toBeGreaterThanOrEqual(2);
        expect(n).toBeLessThanOrEqual(9);
      }
      expect(q.answer).toBe(q.a + q.b);
    }
  });
  it('aynı tohumla aynı soru', () => {
    const seq = (vals: number[]) => {
      let i = 0;
      return () => vals[i++ % vals.length]!;
    };
    expect(makeQuestion(seq([0.5, 0.25]))).toEqual(
      makeQuestion(seq([0.5, 0.25])),
    );
    expect(makeQuestion(seq([0, 0.999]))).toEqual({ a: 2, b: 9, answer: 11 });
  });
});

describe('cevap kontrolü', () => {
  const q = { a: 7, b: 5, answer: 12 };
  it('doğru', () => {
    expect(checkAnswer(q, '12')).toBe(true);
    expect(checkAnswer(q, ' 12 ')).toBe(true);
  });
  it('yanlış, boş, harf', () => {
    expect(checkAnswer(q, '13')).toBe(false);
    expect(checkAnswer(q, '')).toBe(false);
    expect(checkAnswer(q, '  ')).toBe(false);
    expect(checkAnswer(q, 'on iki')).toBe(false);
    expect(checkAnswer(q, '12a')).toBe(false);
    expect(checkAnswer(q, '1e1')).toBe(false);
  });
});
