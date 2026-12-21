import { describe, expect, it } from 'vitest';
import { bigCursorWanted, cursorFactor } from './bigCursor';

describe('cursorFactor (D-049)', () => {
  it.each([
    [1, 10],
    [2, 10],
    [3, 6],
    [4, 3],
    [7, 3],
  ])('%i yaş → %i kat', (age, factor) => {
    expect(cursorFactor(age)).toBe(factor);
  });
});

describe('bigCursorWanted (D-050)', () => {
  const on = {
    desktop: true,
    active: true,
    mode: 'shapes',
    open: true,
    pointerType: 'mouse',
  } as const;

  it('masaüstünde, açık şekil sorusunda, fareyle', () => {
    expect(bigCursorWanted(on)).toBe(true);
  });

  it('üçgen sorusunda da', () => {
    expect(bigCursorWanted({ ...on, mode: 'triangle' })).toBe(true);
  });

  it.each([
    { desktop: false },
    { active: false },
    { mode: 'keys' },
    { mode: 'halves' },
    { mode: null },
    { open: false },
    { pointerType: 'touch' },
    { pointerType: 'pen' },
    { pointerType: null },
  ] as const)('%o → yok', (patch) => {
    expect(bigCursorWanted({ ...on, ...patch })).toBe(false);
  });
});
