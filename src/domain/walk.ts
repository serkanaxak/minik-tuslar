import type { TopicId } from '../content';

/** Merkezden her yöne en çok bu kadar adım: son adım ekran kenarıdır. */
export const WALK_STEPS = 4;

export interface Position {
  x: number;
  y: number;
}

export const CENTER: Position = { x: 0, y: 0 };

const DIRECTIONS: Record<string, Position> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

export function isWalkable(topic: TopicId): boolean {
  return topic === 'animals' || topic === 'vehicles';
}

/** Ok tuşuysa bir adım sonraki (sınırlı) konum, değilse null. */
export function walk(from: Position, key: string): Position | null {
  const d = DIRECTIONS[key];
  if (!d) return null;
  const clamp = (n: number) => Math.min(WALK_STEPS, Math.max(-WALK_STEPS, n));
  return { x: clamp(from.x + d.x), y: clamp(from.y + d.y) };
}
