export const MAX_BUBBLES = 5;

export interface Bubble {
  id: number;
  /** ekranın yüzdesi */
  x: number;
  y: number;
}

/** Ortadaki öğe alanı (yüzde) ile çakışmayan rastgele konum. */
export function randomBubblePosition(rand: () => number = Math.random): {
  x: number;
  y: number;
} {
  for (let i = 0; i < 20; i++) {
    const x = 8 + rand() * 84;
    const y = 8 + rand() * 84;
    if (Math.abs(x - 50) > 26 || Math.abs(y - 50) > 26) return { x, y };
  }
  return { x: 10, y: 10 };
}

export function addBubble(
  list: readonly Bubble[],
  b: Bubble,
): readonly Bubble[] {
  return [...list, b].slice(-MAX_BUBBLES);
}
