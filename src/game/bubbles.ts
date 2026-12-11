export const MAX_BUBBLES = 5;

export interface Bubble {
  id: number;
  /** ekranın yüzdesi */
  x: number;
  y: number;
}

/** CSS ile aynı: .item 60vmin, .bubble 12vmin (yarıçap 6vmin). */
const ITEM_HALF_VMIN = 30;
const BUBBLE_RADIUS_VMIN = 6;

/**
 * Ortadaki öğe karesi (balon yarıçapı kadar genişletilmiş) ile çakışmayan,
 * ekran içinde kalan rastgele konum. Sonuç ekranın yüzdesidir.
 */
export function randomBubblePosition(
  width: number,
  height: number,
  rand: () => number = Math.random,
): { x: number; y: number } {
  const vmin = Math.min(width, height) / 100;
  const r = BUBBLE_RADIUS_VMIN * vmin;
  const clear = ITEM_HALF_VMIN * vmin + r;
  const toPct = (px: number, py: number) => ({
    x: (px / width) * 100,
    y: (py / height) * 100,
  });
  for (let i = 0; i < 30; i++) {
    const px = r + rand() * (width - 2 * r);
    const py = r + rand() * (height - 2 * r);
    if (Math.abs(px - width / 2) > clear || Math.abs(py - height / 2) > clear) {
      return toPct(px, py);
    }
  }
  return toPct(r, r);
}

export function addBubble(
  list: readonly Bubble[],
  b: Bubble,
): readonly Bubble[] {
  return [...list, b].slice(-MAX_BUBBLES);
}
