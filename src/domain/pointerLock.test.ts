import { describe, expect, it } from 'vitest';
import {
  lockAllowed,
  releasesPointerLock,
  wantsPointerLock,
} from './pointerLock';
import type { LockTrigger } from './pointerLock';

const on = { enabled: true, desktop: true, locked: false };
const mouse: LockTrigger = {
  type: 'pointer',
  pointerType: 'mouse',
  onCorner: false,
};

describe('imleç kilidi (D-047)', () => {
  it('başlatma, fare basışı ve tuş kilit ister', () => {
    expect(wantsPointerLock(on, { type: 'start' })).toBe(true);
    expect(wantsPointerLock(on, mouse)).toBe(true);
    expect(wantsPointerLock(on, { type: 'key', key: 'a' })).toBe(true);
  });

  it('ayar kapalı, dokunmatik cihaz ya da zaten kilitliyse istemez', () => {
    for (const off of [
      { enabled: false },
      { desktop: false },
      { locked: true },
    ]) {
      expect(wantsPointerLock({ ...on, ...off }, mouse)).toBe(false);
    }
  });

  it('köşe basışı ve dokunma/kalem kilitlemez', () => {
    expect(wantsPointerLock(on, { ...mouse, onCorner: true })).toBe(false);
    expect(wantsPointerLock(on, { ...mouse, pointerType: 'touch' })).toBe(
      false,
    );
    expect(wantsPointerLock(on, { ...mouse, pointerType: 'pen' })).toBe(false);
  });

  it('soru, ebeveyn ekranı ve şekil sorusunda kilit kalmaz', () => {
    const game = { enabled: true, active: true, clickTargets: false };
    expect(lockAllowed(game)).toBe(true);
    for (const off of [
      { enabled: false },
      { active: false },
      { clickTargets: true },
    ]) {
      expect(lockAllowed({ ...game, ...off })).toBe(false);
    }
  });

  it('Esc bırakır, yeniden istemez', () => {
    expect(releasesPointerLock('Escape')).toBe(true);
    expect(releasesPointerLock('a')).toBe(false);
    expect(wantsPointerLock(on, { type: 'key', key: 'Escape' })).toBe(false);
  });
});
