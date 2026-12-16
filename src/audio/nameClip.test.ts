import { describe, expect, it } from 'vitest';
import { NAME_MAX_SECONDS, NAME_PEAK, prepareNameSamples } from './nameClip';

const RATE = 1000;
const tone = (seconds: number, level: number) =>
  Array.from({ length: seconds * RATE }, (_, i) => (i % 2 ? level : -level));
const silence = (seconds: number) => new Array<number>(seconds * RATE).fill(0);
const peak = (s: Float32Array) =>
  s.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
const prepare = (s: number[]) => prepareNameSamples(new Float32Array(s), RATE);

describe('ad sesi kırpma ve tavan', () => {
  it('baş ve son sessizliği kırpar', () => {
    const out = prepare([...silence(1), ...tone(1, 0.3), ...silence(1)])!;
    expect(out.length).toBeGreaterThanOrEqual(RATE);
    expect(out.length).toBeLessThanOrEqual(RATE * 1.1);
  });
  it('en çok 2 sn', () => {
    expect(prepare(tone(5, 0.3))!.length).toBe(NAME_MAX_SECONDS * RATE);
  });
  it('yüksek kayıt kısılır, kısık kayıt sınırlı yükseltilir', () => {
    expect(peak(prepare(tone(1, 1))!)).toBeLessThanOrEqual(0.11);
    const quiet = peak(prepare(tone(1, 0.02))!);
    expect(quiet).toBeGreaterThan(0.02);
    expect(quiet).toBeLessThanOrEqual(NAME_PEAK);
  });
  it('tepe sınırı aşılmaz', () => {
    const out = prepare([...tone(1, 0.02), 1, ...tone(1, 0.02)])!;
    expect(peak(out)).toBeLessThanOrEqual(NAME_PEAK + 1e-6);
  });
  it('sessiz ya da boş kayıt reddedilir', () => {
    expect(prepare(silence(1))).toBeNull();
    expect(prepare([])).toBeNull();
  });
});
