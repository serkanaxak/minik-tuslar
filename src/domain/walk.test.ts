import { describe, expect, it } from 'vitest';
import { CENTER, WALK_STEPS, isWalkable, walk } from './walk';

describe('ok ile yürüme', () => {
  it('yalnız hayvan ve taşıt yürür', () => {
    expect(isWalkable('animals')).toBe(true);
    expect(isWalkable('vehicles')).toBe(true);
    expect(isWalkable('colors')).toBe(false);
    expect(isWalkable('numbers')).toBe(false);
  });

  it('dört yön bir adım', () => {
    expect(walk(CENTER, 'ArrowRight')).toEqual({ x: 1, y: 0 });
    expect(walk(CENTER, 'ArrowLeft')).toEqual({ x: -1, y: 0 });
    expect(walk(CENTER, 'ArrowUp')).toEqual({ x: 0, y: -1 });
    expect(walk(CENTER, 'ArrowDown')).toEqual({ x: 0, y: 1 });
  });

  it('sınırda durur', () => {
    let right = CENTER;
    let up = CENTER;
    for (let i = 0; i < WALK_STEPS + 3; i++) {
      right = walk(right, 'ArrowRight')!;
      up = walk(up, 'ArrowUp')!;
    }
    expect(right).toEqual({ x: WALK_STEPS, y: 0 });
    expect(up).toEqual({ x: 0, y: -WALK_STEPS });
  });

  it('ok değilse null', () => {
    expect(walk(CENTER, 'a')).toBeNull();
    expect(walk(CENTER, 'Enter')).toBeNull();
  });
});
