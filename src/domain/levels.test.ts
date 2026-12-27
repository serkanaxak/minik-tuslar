import { describe, expect, it } from 'vitest';
import { TOPICS } from '../content';
import { ITEM_LETTER_KEY, LEVELS } from '../content/levels';
import type { Level } from '../content/levels';
import type { KeyInput } from './letter';
import {
  WRONG_LIMIT,
  advanceLevel,
  levelPress,
  levelTarget,
  nextLevel,
  startLevel,
} from './levels';
import type { LevelState } from './levels';
import { DEFAULT_SETTINGS, playlist } from './settings';
import type { PlaylistEntry, ProfileSettings } from './settings';

const s = DEFAULT_SETTINGS;
const animals = playlist({ topics: ['animals'], order: 'byTopic' });
const [b1, b2, b3, b4, b5] = LEVELS as [Level, Level, Level, Level, Level];
const space: KeyInput = { key: ' ', code: 'Space' };
const wrongKey: KeyInput = { key: 'q', code: 'KeyQ' };

/** Beklemesi bitmiş anlarda art arda basar. */
function player(
  level: Level,
  entries: readonly PlaylistEntry[] = animals,
  settings: ProfileSettings = s,
) {
  let now = 0;
  const p = {
    state: startLevel(level) as LevelState,
    target: () => levelTarget(p.state, entries, settings.language),
    press(input: KeyInput, at = (now += 5000)) {
      const r = levelPress(p.state, input, at, settings, entries);
      p.state = r.state;
      return r.effect;
    },
    correct: () => p.press(p.target()!),
  };
  return p;
}

const shownId = (effect: ReturnType<ReturnType<typeof player>['press']>) =>
  effect.type === 'showItem' ? effect.entry.item.id : effect.type;

describe('müfredat baştan sona', () => {
  it('yalnız doğru basışlarla her bölüm tam hedef sayıda biter', () => {
    let level = b1;
    let state = startLevel(level);
    let now = 0;
    const done: string[] = [];
    for (let l = 0; l < LEVELS.length; l++) {
      for (let i = 1; i <= level.goal; i++) {
        const target = levelTarget(state, animals, 'tr')!;
        const r = levelPress(state, target, (now += 5000), s, animals);
        state = r.state;
        expect(r.effect).toMatchObject({
          type: 'showItem',
          counted: true,
          levelDone: i === level.goal,
        });
      }
      done.push(level.id);
      level = nextLevel(level);
      state = startLevel(level, state.game);
    }
    expect(done).toEqual(['b1', 'b2', 'b3', 'b4', 'b5']);
  });

  it('B5ten sonra B5; listede olmayan bölüm kendisi kalır', () => {
    expect(nextLevel(b1)).toBe(b2);
    expect(nextLevel(b5)).toBe(b5);
    const own = { id: 'ozel', keys: ['KeyA'], goal: 2 };
    expect(nextLevel(own)).toBe(own);
  });

  it('bölüm bitince basış baloncuk', () => {
    const p = player({ ...b1, goal: 1 });
    p.correct();
    expect(p.press(space)).toEqual({ type: 'bubble' });
    expect(p.press(wrongKey)).toEqual({ type: 'bubble' });
  });

  it('yeni bölümde konu sırası kaldığı öğeden sürer', () => {
    const p = player(b1);
    p.correct();
    p.state = startLevel(b2, p.state.game);
    expect(shownId(p.correct())).toBe(animals[1]!.item.id);
  });
});

describe('hedef tuş', () => {
  it('tuşlar sırayla döner; etkin öbür tuş yanlıştır', () => {
    const p = player(b2);
    expect(p.target()).toEqual(space);
    expect(p.press({ key: 'Enter', code: 'Enter' })).toEqual({
      type: 'wrong',
      target: space,
    });
    p.correct();
    expect(p.target()).toEqual({ key: 'Enter', code: 'Enter' });
    expect(p.press({ key: 'Enter', code: 'NumpadEnter' }).type).toBe(
      'showItem',
    );
    expect(p.target()).toEqual(space);
  });

  it('oklarda yön bildirilir', () => {
    const p = player(b3);
    expect(p.correct()).toMatchObject({ direction: 'right' });
    expect(p.correct()).toMatchObject({ direction: 'left' });
  });

  it('özel bölümün harf tuşu code ile eşleşir', () => {
    const p = player({ id: 'ozel', keys: ['KeyA'], goal: 2 });
    expect(p.target()).toEqual({ key: 'A', code: 'KeyA' });
    expect(p.press({ key: 'a', code: 'KeyA' }).type).toBe('showItem');
  });
});

describe('bekleme', () => {
  it('öğe ve sesi sürerken doğru da yanlış da baloncuk, sayılmaz', () => {
    const p = player(b1);
    p.press(space, 1000);
    p.state = { ...p.state, game: { ...p.state.game, holdUntil: 6000 } };
    const held = p.state;
    for (const at of [1500, 5999]) {
      expect(p.press(space, at)).toEqual({ type: 'bubble' });
      expect(p.press(wrongKey, at)).toEqual({ type: 'bubble' });
    }
    expect(p.state).toBe(held);
    expect(p.press(space, 6000).type).toBe('showItem');
  });

  it('everyKeyNew beklemez', () => {
    const p = player(b1, animals, { ...s, everyKeyNew: true });
    p.press(space, 0);
    expect(p.press(space, 1).type).toBe('showItem');
    expect(p.press(wrongKey, 2).type).toBe('wrong');
  });
});

describe('yanlış basış (D-072)', () => {
  it('4 yanlışta öğe yok; 5.de öğe gelir, sayılmaz, hedef aynı', () => {
    expect(WRONG_LIMIT).toBe(5);
    const p = player(b2);
    for (let i = 0; i < 4; i++) expect(p.press(wrongKey).type).toBe('wrong');
    expect(p.press(wrongKey)).toMatchObject({
      type: 'showItem',
      counted: false,
      levelDone: false,
    });
    expect(p.state.correct).toBe(0);
    expect(p.state.wrong).toBe(0);
    expect(p.target()).toEqual(space);
  });

  it('yanlış doğru sayısını düşürmez; doğru basış yanlış sayacını sıfırlar', () => {
    const p = player(b1);
    p.correct();
    for (let i = 0; i < 4; i++) p.press(wrongKey);
    expect(p.state.correct).toBe(1);
    p.correct();
    expect(p.state.wrong).toBe(0);
    expect(p.press(wrongKey).type).toBe('wrong');
  });

  it('B5te 5. yanlıştan sonra hedef yeni öğenin harfi', () => {
    const p = player(b5);
    for (let i = 0; i < 5; i++) p.press(wrongKey);
    expect(p.target()!.key).toBe(animals[1]!.item.letterTr);
  });
});

describe('B4 rakamlar', () => {
  it('üst sıra ve sayı takımı sayı öğesini getirir; konu sırası durur', () => {
    const p = player(b1);
    p.correct();
    p.state = startLevel(b4, p.state.game);
    expect(p.press({ key: '1', code: 'Digit1' })).toMatchObject({
      entry: { topic: 'numbers', item: { value: 1 } },
    });
    expect(p.press({ key: '2', code: 'Numpad2' })).toMatchObject({
      entry: { item: { value: 2 } },
    });
    // Shift'li üst sıra
    expect(p.press({ key: '^', code: 'Digit3' })).toMatchObject({
      entry: { item: { value: 3 } },
    });
    p.state = startLevel(b1, p.state.game);
    expect(shownId(p.correct())).toBe(animals[1]!.item.id);
  });

  it('konu sayılar olsa da rakam sırayı ilerletmez', () => {
    const numbers = playlist({ topics: ['numbers'], order: 'byTopic' });
    const p = player(b4, numbers);
    p.correct();
    p.correct();
    expect(p.state.game.index).toBeNull();
  });
});

describe('B5 baş harf', () => {
  it('her konunun her öğesinin harfi TR ve EN hedefidir ve eşleşir', () => {
    for (const topic of TOPICS) {
      for (const language of ['tr', 'en', 'both'] as const) {
        for (const item of topic.items) {
          const one = [{ topic: topic.id, item }];
          const p = player(b5, one, { ...s, language });
          const letter = language === 'en' ? item.letterEn : item.letterTr;
          expect(p.target()).toEqual({ key: letter, code: ITEM_LETTER_KEY });
          expect(p.correct().type).toBe('showItem');
        }
      }
    }
  });

  it.each([
    ['İ', { key: 'i', code: 'Quote' }],
    ['I', { key: 'ı', code: 'KeyI' }],
    ['Ç', { key: 'c', code: 'KeyC' }],
  ])('%s', (letterTr, input) => {
    const item = { ...animals[0]!.item, letterTr, letterEn: 'X' };
    const p = player(b5, [{ topic: 'animals', item }], {
      ...s,
      language: 'both',
    });
    expect(p.press(input).type).toBe('showItem');
  });
});

describe('boş liste', () => {
  it.each(LEVELS)('$id: hata yok, baloncuk', (level) => {
    const p = player(level, []);
    expect(p.press(space)).toEqual({ type: 'bubble' });
    expect(p.press(wrongKey)).toEqual({ type: 'bubble' });
    expect(p.state.correct).toBe(0);
  });

  it('tuşsuz bölüm baloncuk', () => {
    const p = player({ id: 'bos', keys: [], goal: 1 });
    expect(p.target()).toBeNull();
    expect(p.press(space)).toEqual({ type: 'bubble' });
  });
});

describe('bölümden bölüme geçiş: konu (F3-C)', () => {
  const custom = (id: string, topic: 'animals' | 'colors'): Level => ({
    id,
    keys: ['Space'],
    goal: 1,
    topic,
  });
  const after = (from: Level, to: Level) => {
    const first = player(from);
    first.correct();
    first.press(space);
    return { before: first.state, next: advanceLevel(first.state, [from, to]) };
  };

  it('aynı konuda sıra sürer', () => {
    const { before, next } = after(
      custom('a', 'animals'),
      custom('b', 'animals'),
    );
    expect(next).toMatchObject({ level: { id: 'b' }, correct: 0, wrong: 0 });
    expect(next.game).toEqual(before.game);
    expect(next.game.index).not.toBeNull();
  });

  it('konu değişince sıra başa döner, bekleme sürer', () => {
    const { before, next } = after(
      custom('a', 'animals'),
      custom('b', 'colors'),
    );
    expect(next.game).toEqual({ ...before.game, index: null });
    const colors = playlist({ topics: ['colors'], order: 'byTopic' });
    const at = before.game.shownAt!;
    expect(levelPress(next, space, at + 100, s, colors).effect.type).toBe(
      'bubble',
    );
    const r = levelPress(next, space, at + 5000, s, colors);
    expect(r.effect).toMatchObject({ entry: colors[0] });
  });

  it('sonuncu yinelenir', () => {
    const last = custom('a', 'colors');
    const { before, next } = after(last, last);
    expect(next.level.id).toBe('a');
    expect(next.game).toEqual(before.game);
  });
});
