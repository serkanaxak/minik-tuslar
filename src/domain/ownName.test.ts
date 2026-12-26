import { describe, expect, it } from 'vitest';
import { LEARN, OWN_NAME, getLearnLevel } from '../content/learn';
import type { LearnLevel } from '../content/learn';
import type { TopicId } from '../content';
import { learnPreload, learnScript } from './learn';
import type { LearnScript, ScriptStep } from './learn';
import { NAME_LETTERS, nameLetter } from './letter';
import { DEFAULT_SETTINGS } from './settings';
import type { LearnSettings } from './settings';

describe('nameLetter: yazılı addan harf (D-056)', () => {
  it.each([
    ['ada', 'A'],
    ['Deniz', 'D'],
    ['çınar', 'Ç'],
    ['ipek', 'İ'],
    ['İnci', 'İ'],
    ['ılgaz', 'I'],
    ['Irmak', 'I'],
    ['özge', 'Ö'],
    ['şule', 'Ş'],
    ['Ümit', 'Ü'],
    ['  elif', 'E'],
    ['Âlim', 'A'],
    ['îlayda', 'İ'],
    ['Û', 'U'],
    ['C\u0327ınar', 'Ç'],
  ])('%s → %s', (name, letter) => {
    expect(nameLetter(name)).toBe(letter);
  });

  it.each([
    '',
    '   ',
    'Quin',
    'will',
    'Xan',
    'ğ',
    '7ay',
    '-a',
    '😀a',
    'Ñ',
    'Ω',
  ])('"%s" sorulmaz', (name) => {
    expect(nameLetter(name)).toBeNull();
  });

  it('28 harf; içerikte harf başına tek soru, öbür harf farklı', () => {
    expect(NAME_LETTERS).toHaveLength(28);
    expect(OWN_NAME.questions.map((q) => q.letter)).toEqual(NAME_LETTERS);
    for (const q of OWN_NAME.questions) {
      expect(q.text).toBe(
        `{ad}, senin adın ${q.letter} ile başlar. ${q.letter} tuşunu bulur musun?`,
      );
      // Ünlünün adı ve sesi aynı: tek dosya (D-068)
      expect(q.letterLine, q.id).toBe(
        /^[AEIİOÖUÜ]$/.test(q.letter) ? undefined : true,
      );
      expect(q.other, q.id).not.toBe(q.letter);
      expect(q.id).toMatch(/^name-[a-z-]+$/);
      expect(q.id).not.toMatch(/-sound$/);
    }
    expect(new Set(OWN_NAME.questions.map((q) => q.id)).size).toBe(28);
    expect(OWN_NAME.yes.letterLine).toBeUndefined();
  });
});

const topics = Object.keys(LEARN) as TopicId[];
const learnOf = (o: Partial<LearnSettings>) => ({
  learn: { ...DEFAULT_SETTINGS.learn, moves: false, age: 3, ...o },
});

/** Her konu × (karışık + alt konular) × bitince sıradaki/bitsin */
const cases = topics.flatMap((topic) => {
  const level = getLearnLevel(topic, 3)!;
  return [null, ...level.subtopics.map((s) => s.id)].flatMap((subtopic) =>
    (['next', 'stop'] as const).map(
      (onEnd) => [topic, subtopic ?? 'karışık', onEnd, level] as const,
    ),
  );
});

const subOf = (subtopic: string) => (subtopic === 'karışık' ? null : subtopic);

const ownAt = (script: LearnScript) =>
  script.steps.flatMap((s, i) => (s.own ? [i] : []));

/** İlk oynanan bölümün adım sayısı (kendi adı soruları hariç) */
function firstSection(level: LearnLevel, subtopic: string): number {
  if (subtopic !== 'karışık') {
    return level.subtopics.find((s) => s.id === subtopic)!.steps.length;
  }
  return level.subtopics.reduce((n, sub) => {
    const second = sub.steps.findIndex(
      (s, i) => s.kind === 'name' && sub.steps.slice(0, i).some(isName),
    );
    return (
      n + (second < 0 ? sub.steps.length : second) - sub.steps.findIndex(isName)
    );
  }, 0);
}
const isName = (s: { kind: string }) => s.kind === 'name';
const isQuestion = (s?: ScriptStep) => s?.kind === 'question';

describe.each(cases)(
  'kendi adı soruları: %s, %s, %s',
  (_topic, subtopic, onEnd, level) => {
    const settings = learnOf({ subtopic: subOf(subtopic), onEnd });
    const plain = learnScript(level, settings);
    const script = learnScript(level, settings, 'K');

    it('turda tam 2, ilk bölümde, sorusuz örneğin ardından', () => {
      const at = ownAt(script);
      expect(at).toHaveLength(2);
      // Giriş + ilk bölüm + eklenen iki soru
      expect(at[1]!).toBeLessThanOrEqual(firstSection(level, subtopic) + 2);
      for (const i of at) {
        const step = script.steps[i]!;
        const before = script.steps[i - 1]!;
        expect(before.kind).toBe('fact');
        expect(step).toMatchObject({
          id: 'name-k',
          answer: 'letter',
          letter: 'K',
          image: before.image,
          toneId: before.id,
        });
        expect(step.count).toBe(before.count);
        expect(isQuestion(script.steps[i + 1])).toBe(false);
      }
    });

    it('geri kalan sıra aynen; ad yoksa soru yok', () => {
      expect(script.steps.filter((s) => !s.own)).toEqual(plain.steps);
      expect(ownAt(plain)).toEqual([]);
    });
  },
);

describe('kendi adı soruları: kapsam', () => {
  it('2 yaşta harf olsa da sıra aynı', () => {
    const level = getLearnLevel('colors', 2)!;
    const settings = learnOf({ age: 2 });
    expect(learnScript(level, settings, 'K')).toEqual(
      learnScript(level, settings),
    );
  });

  it('seçili okunuşun dosyaları; yönerge ve cevap ad dizininden', () => {
    const level = getLearnLevel('numbers', 3)!;
    for (const [letterSound, suffix] of [
      ['name', ''],
      ['sound', '-sound'],
    ] as const) {
      const script = learnScript(level, learnOf({ letterSound }), 'K');
      const step = script.steps.find((s) => s.own)!;
      const dir = 'assets/audio/tr/learn/name/age3';
      expect(step.path).toBe(`${dir}/name-k${suffix}.mp3`);
      expect(step.instruction?.path).toBe(
        `${dir}/instruction-letter-touch.mp3`,
      );
      expect(step).toMatchObject({ yes: { path: `${dir}/name-yes.mp3` } });
    }
  });
});

describe('önyükleme addan ve harften bağımsız (D-056)', () => {
  it.each(topics)('%s: iki ad ve adsız aynı listeyi ister', (topic) => {
    for (const letterSound of ['name', 'sound'] as const) {
      const level = getLearnLevel(topic, 3)!;
      const settings = learnOf({ letterSound });
      const plan = (letter: string | null) =>
        learnPreload(topic, level, learnScript(level, settings, letter));
      expect(plan('K')).toEqual(plan(null));
      expect(plan('Ş')).toEqual(plan(null));
      // Seçili okunuşta 28 soru, cevap, yönerge
      expect(plan(null).pool.filter((p) => p.includes('/name/'))).toHaveLength(
        30,
      );
      expect(plan(null).audio.filter((p) => p.includes('/name/'))).toEqual([]);
    }
  });

  it('2 yaşta ad sesi istenmez', () => {
    const level = getLearnLevel('colors', 2)!;
    const script = learnScript(level, learnOf({ age: 2 }), 'K');
    expect(learnPreload('colors', level, script).pool).toEqual([]);
  });
});
