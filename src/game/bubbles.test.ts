import { describe, expect, it } from 'vitest';
import { addBubble, MAX_BUBBLES, randomBubblePosition } from './bubbles';

function seq(values: number[]): () => number {
  let i = 0;
  return () => values[i++ % values.length]!;
}

function overlaps(w: number, h: number, p: { x: number; y: number }) {
  const vmin = Math.min(w, h) / 100;
  const px = (p.x / 100) * w;
  const py = (p.y / 100) * h;
  const clear = 36 * vmin;
  return Math.abs(px - w / 2) <= clear && Math.abs(py - h / 2) <= clear;
}

describe('randomBubblePosition', () => {
  const sizes: [string, number, number][] = [
    ['yatay', 1600, 900],
    ['dikey', 900, 1600],
    ['kare', 1000, 1000],
  ];
  for (const [name, w, h] of sizes) {
    it(`${name}: öğe ve balon yarıçapıyla çakışmaz, ekran içinde kalır`, () => {
      let s = 12345;
      const rand = () => {
        s = (s * 1664525 + 1013904223) % 4294967296;
        return s / 4294967296;
      };
      for (let i = 0; i < 500; i++) {
        const p = randomBubblePosition(w, h, rand);
        expect(overlaps(w, h, p)).toBe(false);
        expect(p.x).toBeGreaterThanOrEqual(0);
        expect(p.x).toBeLessThanOrEqual(100);
        expect(p.y).toBeGreaterThanOrEqual(0);
        expect(p.y).toBeLessThanOrEqual(100);
      }
    });
  }

  it('yatayda eski kutu hatası: x=50, y=77 reddedilir', () => {
    // rand 0.5 -> merkez; ardından köşeye düşer
    const p = randomBubblePosition(1600, 900, seq([0.5, 0.77]));
    expect(overlaps(1600, 900, p)).toBe(false);
  });

  it('hep çakışan rastgelede köşe yedeğine düşer', () => {
    const p = randomBubblePosition(1000, 1000, () => 0.5);
    expect(p).toEqual({ x: 6, y: 6 });
  });
});

describe('addBubble', () => {
  it(`en fazla ${MAX_BUBBLES} balon tutar, eskiyi atar`, () => {
    let list: readonly { id: number; x: number; y: number }[] = [];
    for (let id = 0; id < 8; id++) list = addBubble(list, { id, x: 1, y: 1 });
    expect(list).toHaveLength(MAX_BUBBLES);
    expect(list.map((b) => b.id)).toEqual([3, 4, 5, 6, 7]);
  });
});
