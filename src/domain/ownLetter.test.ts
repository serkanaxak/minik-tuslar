import { describe, expect, it } from 'vitest';
import { LEARN, OWN_LETTERS, getLearnLevel } from '../content/learn';
import { learnPreload, learnScript, lineClipPath } from './learn';
import type { LearnScript, ScriptStep } from './learn';
import { DEFAULT_SETTINGS, preloadPlan } from './settings';
import type { LearnSettings } from './settings';

/** Ad harfi bölümü (F8-F, D-067, D-068) */

const level = getLearnLevel('letters', 3)!;
const learnOf = (o: Partial<LearnSettings> = {}) => ({
  learn: {
    ...DEFAULT_SETTINGS.learn,
    topic: 'letters' as const,
    age: 3,
    ...o,
  },
});
const sectionOf = (id: string) =>
  OWN_LETTERS.sections.find((s) => s.id === id)!;
const isOwnStep = (s: ScriptStep, id: string) =>
  sectionOf(id).steps.some((x) => x.id === s.id);
const ids = (steps: readonly { id: string }[]) => steps.map((s) => s.id);
const nameQuestions = (script: LearnScript) =>
  script.steps.flatMap((s, i) => (s.own ? [i] : []));
const sub = (id: string) => level.subtopics.find((s) => s.id === id)!;
const letters = OWN_LETTERS.sections.map((s) => [s.letter, s.id] as const);

describe.each(letters)('adı %s ile başlayan', (letter, id) => {
  const size = sectionOf(id).steps.length;

  it('seçili harften sonra ikinci bölüm; iki soru o bölümde', () => {
    const script = learnScript(level, learnOf({ subtopic: 'k' }), letter);
    const plain = learnScript(level, learnOf({ subtopic: 'k' }));
    // giriş + K + hareket + ad harfi (iki soruyla) + hareket
    const from = 1 + sub('k').steps.length + 1;
    expect(ids(script.steps.slice(0, from))).toEqual(
      ids(plain.steps.slice(0, from)),
    );
    const own = script.steps.slice(from, from + size + 2);
    expect(ids(own.filter((s) => !s.own))).toEqual(ids(sectionOf(id).steps));
    const at = nameQuestions(script);
    expect(at).toHaveLength(2);
    for (const i of at) {
      expect(i).toBeGreaterThanOrEqual(from);
      expect(i).toBeLessThan(from + size + 2);
      expect(script.steps[i - 1]!.kind).toBe('fact');
      expect(script.steps[i]).toMatchObject({ letter, answer: 'letter' });
    }
    // İlk ve son örneğin ardından
    expect(at[0]).toBe(from + 3);
    expect(at[1]).toBe(from + size);
    const move = script.steps[from + size + 2]!;
    expect(move.kind).toBe('move');
    expect(move.path).toBe(script.moves[1]!.path);
    expect(script.moves).toHaveLength(plain.moves.length + 1);
    // Kalan sıra aynen
    expect(ids(script.steps.slice(from + size + 3))).toEqual(
      ids(plain.steps.slice(from)),
    );
  });

  it('"bitsin": seçili harf + ad harfi, sonra biter', () => {
    const script = learnScript(
      level,
      learnOf({ subtopic: 'k', onEnd: 'stop' }),
      letter,
    );
    expect(script.steps).toHaveLength(
      1 + sub('k').steps.length + 1 + size + 2 + 1,
    );
    expect(script.moves).toHaveLength(2);
  });

  it('sondan başa: seçili harften yine hemen sonra', () => {
    const script = learnScript(level, learnOf({ subtopic: 's' }), letter);
    const i = script.steps.findIndex((s) => isOwnStep(s, id));
    expect(i).toBe(1 + sub('s').steps.length + 1);
    expect(script.loopFrom).toBe(1);
  });

  it('karışık: her turun ikinci örneği; sorular ilk turda', () => {
    const script = learnScript(level, learnOf(), letter);
    const plain = learnScript(level, learnOf());
    const names = script.steps.filter((s) => s.kind === 'name');
    const perRound = level.subtopics.length + 1;
    const mine = sectionOf(id).steps.filter((s) => s.kind === 'name');
    mine.forEach((step, round) => {
      expect(names[round * perRound + 1]!.id).toBe(step.id);
    });
    // Tanıtım ve özet karışıkta yok
    expect(script.steps.some((s) => s.id === `${id}-recap`)).toBe(false);
    expect(script.steps.some((s) => s.id === `${id}-subject`)).toBe(false);
    const at = nameQuestions(script);
    expect(at).toHaveLength(2);
    const firstMove = script.steps.findIndex((s) => s.kind === 'move');
    for (const i of at) expect(i).toBeLessThan(firstMove);
    expect(
      script.steps.filter((s) => !s.own && !isOwnStep(s, id)),
    ).toHaveLength(plain.steps.length);
  });

  it('ses yolları: kendi dizini, hazır satır, seçili okunuş', () => {
    for (const [letterSound, suffix] of [
      ['name', ''],
      ['sound', '-sound'],
    ] as const) {
      const script = learnScript(
        level,
        learnOf({ subtopic: 'k', letterSound }),
        letter,
      );
      const dir = 'assets/audio/tr/learn/own-letters/age3';
      const by = (stepId: string) =>
        script.steps.find((s) => s.id === stepId)!.path;
      expect(by(`${id}-subject`)).toBe(`${dir}/${id}-subject${suffix}.mp3`);
      for (const s of sectionOf(id).steps.filter((x) => x.from)) {
        expect(by(s.id)).toBe(`assets/audio/tr/learn/${s.from}.mp3`);
      }
    }
  });
});

describe('ad harfi bölümü: kapsam', () => {
  it.each([null, 'A', 'K', 'Ğ', 'Q', 'G', 'Z'])(
    '%s: sıra içerikte harf yoksa aynı',
    (letter) => {
      for (const subtopic of [null, 'k']) {
        const script = learnScript(level, learnOf({ subtopic }), letter);
        expect(script.steps.filter((s) => !s.own)).toEqual(
          learnScript(level, learnOf({ subtopic })).steps,
        );
      }
    },
  );

  it('diğer konular ve 2 yaş aynı', () => {
    for (const [topic, levels] of Object.entries(LEARN)) {
      if (topic === 'letters') continue;
      for (const l of levels!) {
        const s = learnOf({ age: l.age });
        const script = learnScript(l, s, 'C');
        expect(script.steps.filter((x) => !x.own)).toEqual(
          learnScript(l, s).steps,
        );
      }
    }
  });

  it('hareketler kapalıyken bölüm yine gelir, hareket yok', () => {
    const script = learnScript(
      level,
      learnOf({ subtopic: 'k', moves: false }),
      'C',
    );
    expect(script.steps.some((s) => isOwnStep(s, 'c'))).toBe(true);
    expect(script.moves).toEqual([]);
  });
});

const settingsCases = [null, 'k'].flatMap((subtopic) =>
  (['next', 'stop'] as const).flatMap((onEnd) =>
    (['name', 'sound'] as const).flatMap((letterSound) =>
      [true, false].map((moves) =>
        learnOf({ subtopic, onEnd, letterSound, moves }),
      ),
    ),
  ),
);

describe('önyükleme harfi ele vermez (D-068)', () => {
  it('oynanacak her ses ve görsel, addan bağımsız listede', () => {
    for (const settings of settingsCases) {
      const plan = learnPreload('letters', level, learnScript(level, settings));
      const audio = new Set([...plan.audio, ...plan.pool]);
      const images = new Set(plan.images);
      expect(plan.pool.filter((p) => plan.audio.includes(p))).toEqual([]);
      expect(new Set(plan.pool).size).toBe(plan.pool.length);
      for (const [letter] of letters) {
        const script = learnScript(level, settings, letter);
        // "bitsin"de hareketler sıradan döner: yalnız adım sayısı kadarı çalar
        const count = script.steps.filter((x) => x.kind === 'move').length;
        const moves =
          settings.learn.onEnd === 'next'
            ? script.moves
            : script.moves.slice(0, count);
        for (const move of moves) {
          const { key, touch } = move.instructions;
          expect(images).toContain(move.image);
          for (const l of [move, key, touch, move.done]) {
            expect(audio, l.path).toContain(l.path);
          }
        }
        for (const step of [...script.steps, script.outro]) {
          if (step.kind === 'move') continue;
          if (step.image) expect(images, step.image).toContain(step.image);
          const path =
            step.path ??
            lineClipPath('letters', level, step, settings.learn.letterSound);
          // Kapanış yalnız "bitsin"de çalar
          if (step.kind !== 'outro' || settings.learn.onEnd === 'stop') {
            expect(audio, path).toContain(path);
          }
        }
      }
    }
  });

  it('havuz içerik sırasıyla bütün ad harflerini taşır', () => {
    const { pool, images } = preloadPlan({
      ...DEFAULT_SETTINGS,
      mode: 'learn',
      ...learnOf(),
    });
    const at = OWN_LETTERS.sections.map((s) =>
      pool.findIndex((p) => p.includes(`/own-letters/age3/${s.id}-subject`)),
    );
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(images).toContain('assets/img/learn/ring-buoy.svg');
  });

  it('diğer konuların havuzunda ad harfi yok', () => {
    const { pool } = preloadPlan({
      ...DEFAULT_SETTINGS,
      mode: 'learn',
      ...learnOf({ topic: 'colors' }),
    });
    expect(pool.filter((p) => p.includes('own-letters'))).toEqual([]);
  });

  it('ünlü satırları iki okunuşta aynı dosya', () => {
    const step = sub('a').steps[0]!;
    expect(lineClipPath('letters', level, step, 'sound')).toBe(
      lineClipPath('letters', level, step, 'name'),
    );
  });
});
