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
      topic: 'animals' as const,
      age: 2,
      lang: 'tr' as const,
      intro: { ...text('intro'), image: 'i.svg' },
      instructionShapes: text('is'),
      instructionKeys: text('ik'),
      instructionTriangle: text('it'),
      instructionHalves: text('ih'),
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

describe('öğrenme yürütücüsü: söylenirken gösterme', () => {
  const level = getLearnLevel('colors', 2)!;
  const script = learnScript(level, {
    learn: { ...DEFAULT_SETTINGS.learn, subtopic: 'red' },
  });

  /** İlk soruya kadar ilerler. Soru dizisi 8 sn, yönergesi 4 sn sayılır. */
  async function toQuestion(ms: number | null) {
    const audio = {
      playItem: vi.fn(async () => null),
      playClips: vi.fn(async () => ms),
      clipMs: vi.fn(() => 4000),
      stop: vi.fn(),
    };
    const views: (typeof EMPTY_VIEW)[] = [];
    let view = EMPTY_VIEW;
    const runner = createLearnRunner({
      topic: 'colors',
      level,
      script,
      cooldownMs: 2000,
      audio,
      isTouch: () => false,
      onView: (v) => {
        view = v;
        views.push(v);
      },
      onBubble: () => {},
    });
    runner.setActive(true);
    for (;;) {
      runner.press({ source: 'other' });
      if (view.mode) break;
      await vi.advanceTimersByTimeAsync(9000);
    }
    views.length = 0;
    return { runner, audio, views, now: () => view };
  }
  const cues = (views: (typeof EMPTY_VIEW)[]) =>
    views.map((v) => v.cue).filter((c, i, all) => c !== all[i - 1]);

  it('yönerge sırasında önce evet, sonra hayır; bitince ikisi açık', async () => {
    const { runner, audio, views, now } = await toQuestion(8000);
    expect(audio.clipMs).toHaveBeenLastCalledWith(
      'assets/audio/tr/learn/colors/age2/instruction-halves.mp3',
    );
    await vi.advanceTimersByTimeAsync(3999);
    expect(now().cue).toBeNull();
    await vi.advanceTimersByTimeAsync(1);
    expect(now()).toMatchObject({ cue: 'yes', speaking: true });
    await vi.advanceTimersByTimeAsync(2000);
    expect(now()).toMatchObject({ cue: 'no', speaking: true });
    await vi.advanceTimersByTimeAsync(2000);
    expect(now()).toMatchObject({ cue: null, speaking: false });
    expect(cues(views)).toEqual(['yes', 'no', null]);
    runner.dispose();
  });

  it('kilit ekranından dönünce yönerge ve sıra baştan', async () => {
    const { runner, audio, views, now } = await toQuestion(8000);
    await vi.advanceTimersByTimeAsync(4500);
    runner.setActive(false);
    expect(now().cue).toBeNull();
    await vi.advanceTimersByTimeAsync(20000);
    expect(now().cue).toBeNull();
    views.length = 0;
    runner.setActive(true);
    const calls = audio.playClips.mock.calls;
    expect(calls.at(-1)).toEqual(calls.at(-2));
    await vi.advanceTimersByTimeAsync(8000);
    expect(cues(views)).toEqual([null, 'yes', 'no', null]);
    runner.dispose();
  });

  it('ses çalınamazsa gösterme yok; soru açılır ve cevaplanır', async () => {
    const { runner, views, now } = await toQuestion(null);
    await vi.advanceTimersByTimeAsync(2000);
    expect(now()).toMatchObject({ open: true, speaking: false });
    expect(cues(views)).toEqual([null]);
    runner.press({ source: 'key', code: 'KeyA' });
    expect(now().line).toBe('red-question-yes');
    runner.dispose();
  });
});

describe('öğrenme yürütücüsü: hareket adımı', () => {
  const level = getLearnLevel('colors', 2)!;
  const scriptOf = (subtopic: string) =>
    learnScript(level, { learn: { ...DEFAULT_SETTINGS.learn, subtopic } });

  async function toMove(touch = false, subtopic = 'red') {
    const audio = {
      playItem: vi.fn(async () => null),
      playClips: vi.fn(async () => 3000),
      clipMs: vi.fn(() => 1500),
      stop: vi.fn(),
    };
    let view = EMPTY_VIEW;
    const runner = createLearnRunner({
      topic: 'colors',
      level,
      script: scriptOf(subtopic),
      cooldownMs: 2000,
      audio,
      isTouch: () => touch,
      onView: (v) => (view = v),
      onBubble: () => {},
    });
    runner.setActive(true);
    for (;;) {
      runner.press({ source: 'other' });
      if (view.step?.kind === 'move') break;
      await vi.advanceTimersByTimeAsync(4000);
      // açık soru: evet
      if (view.open) {
        runner.press({ source: 'key', code: 'KeyA' });
        runner.press({ source: 'shape', answer: 'yes' });
        await vi.advanceTimersByTimeAsync(4000);
      }
    }
    return { runner, audio, now: () => view };
  }
  const clip = (id: string) => `assets/audio/tr/learn/moves/${id}.mp3`;

  it('istek + tuş yönergesi; doğru ok kapanışı söyler', async () => {
    const { runner, audio, now } = await toMove(false, 'brown');
    expect(audio.playClips).toHaveBeenLastCalledWith([
      clip('arms-up-request'),
      clip('instruction-up'),
    ]);
    expect(now()).toMatchObject({ control: 'key', open: true, moved: false });
    await vi.advanceTimersByTimeAsync(3000);
    runner.press({ source: 'key', code: 'ArrowUp' });
    expect(audio.playClips).toHaveBeenLastCalledWith([clip('arms-up-done')]);
    expect(now()).toMatchObject({ open: false, moved: true });
    runner.dispose();
  });

  it('Boşluk hareketi: ses sürerken sayılmaz, sonra kapanış', async () => {
    const { runner, audio, now } = await toMove();
    expect(audio.playClips).toHaveBeenLastCalledWith([
      clip('colors-red-request'),
      clip('instruction-space'),
    ]);
    runner.press({ source: 'key', code: 'Space' });
    expect(now()).toMatchObject({ open: true, moved: false });
    await vi.advanceTimersByTimeAsync(3000);
    runner.press({ source: 'key', code: 'Space' });
    expect(audio.playClips).toHaveBeenLastCalledWith([clip('colors-red-done')]);
    expect(now()).toMatchObject({ open: false, moved: true });
    runner.dispose();
  });

  it('dokunmatikte ok ya da yeşil yuvarlak ve kısa yönerge', async () => {
    for (const [subtopic, id, instruction] of [
      ['brown', 'arms-up', 'instruction-touch'],
      ['red', 'colors-red', 'instruction-circle'],
    ] as const) {
      const { runner, audio, now } = await toMove(true, subtopic);
      expect(audio.playClips).toHaveBeenLastCalledWith([
        clip(`${id}-request`),
        clip(instruction),
      ]);
      expect(now().control).toBe('button');
      await vi.advanceTimersByTimeAsync(3000);
      runner.press({ source: 'button' });
      expect(audio.playClips).toHaveBeenLastCalledWith([clip(`${id}-done`)]);
      runner.dispose();
    }
  });

  it('ara verince süre durur; dönüşte 15 sn baştan', async () => {
    const { runner, now } = await toMove();
    await vi.advanceTimersByTimeAsync(3000 + 10000);
    runner.setActive(false);
    await vi.advanceTimersByTimeAsync(60000);
    expect(now().step!.kind).toBe('move');
    runner.setActive(true);
    await vi.advanceTimersByTimeAsync(14000);
    expect(now().step!.kind).toBe('move');
    await vi.advanceTimersByTimeAsync(2000);
    expect(now().step!.id).toBe('orange-color');
    expect(now()).toMatchObject({ control: null, moved: false });
    runner.dispose();
  });
});

describe('öğrenme yürütücüsü: cevapsız soru', () => {
  it('küsuratlı ses süresinde de 15 sn sonra devam edilir', async () => {
    const level = getLearnLevel('colors', 3)!;
    const script = learnScript(level, DEFAULT_SETTINGS);
    let view = EMPTY_VIEW;
    const runner = createLearnRunner({
      topic: 'colors',
      level,
      script,
      cooldownMs: 2000,
      // Gerçek ses süresi tam milisaniye değildir
      audio: {
        playItem: async () => null,
        playClips: async () => 3000.7,
        stop: () => {},
      },
      isTouch: () => false,
      onView: (v) => (view = v),
      onBubble: () => {},
    });
    runner.setActive(true);
    for (;;) {
      runner.press({ source: 'other' });
      await vi.advanceTimersByTimeAsync(4000);
      if (view.mode) break;
    }
    await vi.advanceTimersByTimeAsync(16000);
    expect(view.line).toBe(script.noAnswer.id);
    runner.dispose();
  });
});
