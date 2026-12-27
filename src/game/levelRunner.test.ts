import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LEVELS } from '../content/levels';
import type { AudioPort } from '../audio/port';
import { DEFAULT_SETTINGS, playlist } from '../domain/settings';
import { CELEBRATE_MS, createLevelRunner } from './levelRunner';
import type { LevelView } from './levelRunner';

const SPACE = { code: 'Space', key: ' ' };
const entries = playlist(DEFAULT_SETTINGS);

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(100_000);
});
afterEach(() => {
  vi.useRealTimers();
});

/** Ses süreleri elle çözülür: her `playItem` çağrısı bir `resolve` bırakır. */
function setup({ level = 0 } = {}) {
  const sounds: ((ms: number | null) => void)[] = [];
  const playWrong = vi.fn();
  const audio: AudioPort = {
    playWrong,
    playItem: () => new Promise((resolve) => sounds.push(resolve)),
    playClips: () => Promise.resolve(null),
    stop: vi.fn(),
  };
  let view = {} as LevelView;
  const onBubble = vi.fn();
  const onLevelDone = vi.fn();
  const runner = createLevelRunner({
    level: LEVELS[level]!,
    entries,
    settings: DEFAULT_SETTINGS,
    audio,
    onView: (v) => (view = v),
    onBubble,
    onLevelDone,
  });
  runner.setActive(true);
  view = runner.view();
  const sound = async (ms: number | null) => {
    sounds.at(-1)!(ms);
    await vi.advanceTimersByTimeAsync(0);
  };
  return {
    runner,
    playWrong,
    sounds,
    sound,
    onBubble,
    onLevelDone,
    view: () => view,
  };
}

/** Bölümün ilk dört doğru basışı. */
async function fourCorrect(t: ReturnType<typeof setup>) {
  for (let i = 0; i < 4; i++) {
    t.runner.press(SPACE);
    await t.sound(1000);
    await vi.advanceTimersByTimeAsync(2000);
  }
}

describe('bölüm yürütücüsü', () => {
  it('yanlış tuş: baloncuk ve bakış; öğe yok', () => {
    const t = setup();
    t.runner.press({ code: 'KeyA', key: 'a' });
    expect(t.view()).toMatchObject({ wrongs: 1, shown: null });
    expect(t.onBubble).toHaveBeenCalledTimes(1);
    expect(t.sounds).toHaveLength(0);
  });

  it('"pıt" ayar kapalıyken çalmaz; açıkken yalnız sayılan yanlışta', async () => {
    const t = setup();
    const wrong = { code: 'KeyA', key: 'a' };
    t.runner.press(wrong);
    expect(t.playWrong).not.toHaveBeenCalled();
    t.runner.setWrongSound(true);
    t.runner.press(wrong);
    expect(t.playWrong).toHaveBeenCalledTimes(1);
    // Doğru basış ve beklemedeki basış "pıt" çıkarmaz
    t.runner.press(SPACE);
    t.runner.press(wrong);
    expect(t.playWrong).toHaveBeenCalledTimes(1);
  });

  it('kutlama son ses bitince gelir, sonra sıradaki bölüm açılır', async () => {
    const t = setup();
    await fourCorrect(t);
    t.runner.press(SPACE);
    expect(t.onLevelDone).toHaveBeenCalledWith(LEVELS[0]);
    expect(t.view().target).toBeNull();
    await t.sound(5000);
    await vi.advanceTimersByTimeAsync(4999);
    expect(t.view().celebrating).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(t.view().celebrating).toBe(true);
    // Kutlamada basış yalnız baloncuk.
    t.runner.press(SPACE);
    expect(t.sounds).toHaveLength(5);
    await vi.advanceTimersByTimeAsync(CELEBRATE_MS);
    expect(t.view()).toMatchObject({
      celebrating: false,
      shown: null,
      level: LEVELS[1],
      target: { code: 'Space' },
    });
  });

  it('ses çalınamazsa öğe yine 2 sn görünür', async () => {
    const t = setup();
    await fourCorrect(t);
    t.runner.press(SPACE);
    await t.sound(null);
    await vi.advanceTimersByTimeAsync(1999);
    expect(t.view().celebrating).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(t.view().celebrating).toBe(true);
  });

  it('ebeveyn ekranı açıkken zaman durur', async () => {
    const t = setup();
    await fourCorrect(t);
    t.runner.press(SPACE);
    t.runner.setActive(false);
    await t.sound(1000);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(t.view().celebrating).toBe(false);
    t.runner.setActive(true);
    await vi.advanceTimersByTimeAsync(0);
    expect(t.view().celebrating).toBe(true);
    t.runner.setActive(false);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(t.view().level).toBe(LEVELS[0]);
    t.runner.setActive(true);
    await vi.advanceTimersByTimeAsync(CELEBRATE_MS);
    expect(t.view().level).toBe(LEVELS[1]);
  });

  it('eski sesin süresi yeni öğeyi etkilemez', async () => {
    const t = setup();
    t.runner.press(SPACE);
    await vi.advanceTimersByTimeAsync(2000);
    t.runner.press(SPACE);
    t.sounds[0]!(60_000);
    await vi.advanceTimersByTimeAsync(2000);
    t.runner.press(SPACE);
    expect(t.view().count).toBe(3);
  });

  it('B3: doğru ok rehberi bir adım yürütür', async () => {
    const t = setup({ level: 2 });
    t.runner.press({ code: 'ArrowRight', key: 'ArrowRight' });
    expect(t.view().guide).toEqual({ x: 1, y: 0 });
    await vi.advanceTimersByTimeAsync(2000);
    t.runner.press({ code: 'ArrowLeft', key: 'ArrowLeft' });
    expect(t.view().guide).toEqual({ x: 0, y: 0 });
  });

  it('B5: ikinci harf hedef yerine sayılmaz', () => {
    const t = setup({ level: 4 });
    const { target, other } = t.view();
    expect(other).toBeTruthy();
    expect(other).not.toBe(target!.key);
  });
});
