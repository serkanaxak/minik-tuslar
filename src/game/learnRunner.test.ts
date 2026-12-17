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

describe('öğrenme yürütücüsü: ad sesi', () => {
  it('varsa {ad} satırında önce ad parçası, yoksa yalnız satır', () => {
    const level = getLearnLevel('colors', 2)!;
    const intro = 'assets/audio/tr/learn/colors/age2/intro.mp3';
    for (const name of [null, 'local:learn.name']) {
      const audio = {
        playItem: vi.fn(async () => null),
        playClips: vi.fn(async () => 5000),
        stop: vi.fn(),
      };
      const runner = createLearnRunner({
        topic: 'colors',
        level,
        script: learnScript(level, DEFAULT_SETTINGS),
        cooldownMs: 2000,
        audio,
        isTouch: () => false,
        onView: () => {},
        onBubble: () => {},
      });
      runner.setNameClip(name);
      runner.press({ source: 'other' });
      expect(audio.playClips).toHaveBeenCalledWith(
        name ? [name, intro] : [intro],
      );
      runner.dispose();
    }
  });
});

describe('öğrenme yürütücüsü: doğal ses', () => {
  it('sound adımında ses dizisi satır + doğal ses; bekleme dizi bitişine kadar', async () => {
    const text = (id: string) => ({ id, text: id });
    const level = {
      age: 2,
      lang: 'tr' as const,
      intro: { ...text('intro'), image: 'i.svg' },
      instructionShapes: text('is'),
      instructionKeys: text('ik'),
      noAnswer: text('na'),
      outro: { ...text('outro'), image: 'o.svg' },
      subtopics: [
        {
          id: 'farm',
          steps: [
            {
              ...text('cow-name'),
              kind: 'name' as const,
              image: 'cow.svg',
              item: 'cow',
              sound: true as const,
            },
          ],
        },
      ],
    };
    const audio = {
      playItem: vi.fn(async () => null),
      playClips: vi.fn(async () => 6000),
      stop: vi.fn(),
    };
    let view = EMPTY_VIEW;
    const runner = createLearnRunner({
      topic: 'animals',
      level,
      script: learnScript(level, { learn: { ...DEFAULT_SETTINGS.learn } }),
      cooldownMs: 2000,
      audio,
      isTouch: () => false,
      onView: (v) => (view = v),
      onBubble: () => {},
    });
    runner.setActive(true);
    runner.press({ source: 'other' });
    await vi.advanceTimersByTimeAsync(7000);
    audio.playClips.mockClear();
    // sıradaki: cow-name
    runner.press({ source: 'other' });
    expect(audio.playClips).toHaveBeenCalledWith([
      'assets/audio/tr/learn/animals/age2/cow-name.mp3',
      'assets/sfx/animals/cow.mp3',
    ]);
    await vi.advanceTimersByTimeAsync(5000);
    expect(view.speaking).toBe(true);
    await vi.advanceTimersByTimeAsync(1500);
    expect(view.speaking).toBe(false);
  });
});
