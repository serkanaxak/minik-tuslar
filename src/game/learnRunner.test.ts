import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getLearnLevel } from '../content/learn';
import { learnScript } from '../domain/learn';
import { DEFAULT_SETTINGS } from '../domain/settings';
import { EMPTY_VIEW, createLearnRunner } from './learnRunner';

beforeEach(() => vi.useFakeTimers({ now: 0 }));
afterEach(() => vi.useRealTimers());

describe('öğrenme yürütücüsü: ara verme', () => {
  it('kilit ekranında susar; dönüşte yarım satırı baştan söyler', async () => {
    const level = getLearnLevel('colors', 2)!;
    const audio = {
      playItem: vi.fn(async () => null),
      playClips: vi.fn(async () => 5000),
      stop: vi.fn(),
    };
    let view = EMPTY_VIEW;
    const runner = createLearnRunner({
      topic: 'colors',
      level,
      script: learnScript(level, DEFAULT_SETTINGS),
      cooldownMs: 2000,
      audio,
      isTouch: () => false,
      onView: (v) => (view = v),
      onBubble: () => {},
    });
    runner.setActive(true);
    runner.press({ source: 'other' });
    await vi.advanceTimersByTimeAsync(1000);

    runner.setActive(false);
    expect(audio.stop).toHaveBeenCalled();
    expect(view.speaking).toBe(false);
    await vi.advanceTimersByTimeAsync(20000);
    expect(audio.playClips).toHaveBeenCalledTimes(1);

    runner.setActive(true);
    expect(audio.playClips).toHaveBeenCalledTimes(2);
    expect(audio.playClips.mock.calls[1]).toEqual(
      audio.playClips.mock.calls[0],
    );
    expect(view).toMatchObject({ line: 'intro', speaking: true });

    // Satır bittikten sonra ara verilirse yeniden söylenmez.
    await vi.advanceTimersByTimeAsync(6000);
    runner.setActive(false);
    runner.setActive(true);
    expect(audio.playClips).toHaveBeenCalledTimes(2);
  });
});
