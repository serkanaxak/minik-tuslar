import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { learnClipPath } from '../domain/learn';
import { matchesLetter } from '../domain/letter';
import { COLORS, NUMBERS, TOPICS, getTopic } from './index';
import type { TopicId } from './index';
import {
  ANSWER_PATHS,
  ARROW_PATHS,
  LEARN,
  MOVES,
  getLearnLevel,
  OWN_LETTERS,
  OWN_NAME,
} from './learn';
import type { LearnStep, LearnText, LearnTopicId } from './learn';

const root = join(__dirname, '../..');
const allMoves = Object.entries(MOVES.topics).flatMap(([topic, subs]) =>
  Object.entries(subs).map(([sub, move]) => [topic, sub, move] as const),
);
const topics: TopicId[] = ['colors', 'animals', 'vehicles', 'numbers'];
/** Sesi tamam ve sınır içindeki konular. */
const withAudio: TopicId[] = ['colors', 'animals', 'vehicles', 'numbers'];

const questions = (list: readonly LearnStep[]) =>
  list.flatMap((s) => (s.kind === 'question' ? [s] : []));
const linesOf = (list: readonly LearnStep[]): LearnText[] => [
  ...list,
  ...questions(list).flatMap((q) => ('no' in q ? [q.yes, q.no] : [q.yes])),
];
const VOWEL = /^[AEIİOÖUÜ]$/;
const words = (text: string) => text.replace('{ad}, ', '').split(/\s+/).length;
/** Harf yollarında çizim yok */
const answerImages = Object.values(ANSWER_PATHS).flatMap((a) =>
  a.yes ? [a.yes, a.no] : [],
);
const allImages = (id: TopicId) => {
  const level = getLearnLevel(id, 2)!;
  return [
    level.intro.image,
    level.outro.image,
    ...level.subtopics.flatMap((s) => s.steps.map((x) => x.image)),
  ];
};

describe.each(topics)('öğrenme içeriği: %s, 2 yaş, TR', (topic) => {
  const level = getLearnLevel(topic, 2)!;
  const steps = level.subtopics.flatMap((s) => s.steps);
  const shared = [
    level.intro,
    level.instructionShapes,
    level.instructionKeys,
    level.instructionTriangle,
    level.instructionHalves,
    level.noAnswer,
    level.outro,
  ];
  const lines = [...shared.map((l) => l!), ...linesOf(steps)];
  const images = [...allImages(topic), ...answerImages];
  const items = getTopic(topic).items;
  const isGroup = (id: string) => !items.some((i) => i.id === id);

  it('seviye ve ortak satırlar', () => {
    expect(level.lang).toBe('tr');
    expect(shared.map((l) => l!.id)).toEqual([
      'intro',
      'instruction-shapes',
      'instruction-keys',
      'instruction-triangle',
      'instruction-halves',
      'no-answer',
      'outro',
    ]);
  });

  it('alt konular: renk ve sayıda öğe sırasıyla; grupta etiketli', () => {
    const ids = level.subtopics.map((s) => s.id);
    if (topic === 'colors') expect(ids).toEqual(COLORS.map((c) => c.id));
    else if (topic === 'numbers') {
      expect(ids).toEqual(NUMBERS.filter((n) => n.value <= 5).map((n) => n.id));
    } else {
      expect(ids.length).toBeGreaterThanOrEqual(4);
      for (const sub of level.subtopics) {
        expect(isGroup(sub.id), sub.id).toBe(true);
        expect(sub.label?.trim(), sub.id).toBeTruthy();
      }
    }
  });

  it('satır id benzersiz ve ASCII', () => {
    const ids = lines.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z][a-z0-9-]*$/);
  });

  it('her alt konu: subject, ≥ 5 name/fact çifti, bir soru, sonda recap', () => {
    for (const sub of level.subtopics) {
      const [first, ...rest] = sub.steps;
      const last = rest.pop()!;
      expect(first, sub.id).toMatchObject({ kind: 'subject' });
      expect(last, sub.id).toMatchObject({
        kind: 'recap',
        image: first!.image,
      });
      const item = items.find((i) => i.id === sub.id);
      if (topic === 'colors' || topic === 'numbers') {
        expect(first!.image, sub.id).toBe(item!.image);
      }
      expect(questions(rest), sub.id).toHaveLength(1);
      const pairs = rest.filter((s) => s.kind !== 'question');
      expect(pairs.length, sub.id).toBeGreaterThanOrEqual(10);
      for (let i = 0; i < pairs.length; i += 2) {
        const name = pairs[i]!;
        const fact = pairs[i + 1]!;
        expect(name.kind, name.id).toBe('name');
        expect(fact.kind, fact.id).toBe('fact');
        expect(fact.image, fact.id).toBe(name.image);
      }
      const facts = pairs.filter((s) => s.kind === 'fact').map((s) => s.text);
      expect(new Set(facts).size, sub.id).toBe(facts.length);
    }
  });

  it('soru, ait olduğu örneğin bilgisinden hemen sonra gelir', () => {
    for (const q of questions(steps)) {
      expect(steps[steps.indexOf(q) - 1], q.id).toMatchObject({
        kind: 'fact',
        image: q.image,
      });
    }
  });

  it('cevap yolu alt konu sırasıyla döner; en az yarısı klavye (D-052)', () => {
    const cycle = [
      'halves',
      'shapes',
      'keys',
      'halves',
      'triangle',
      'keys',
    ] as const;
    const answers = questions(steps).map((q) => q.answer);
    expect(answers).toEqual(
      level.subtopics.map((_, i) => cycle[i % cycle.length]),
    );
    const keyboard = answers.filter((a) => !ANSWER_PATHS[a].onScreen);
    expect(keyboard.length * 2).toBeGreaterThanOrEqual(answers.length);
  });

  it('yeni yönerge metinleri (D-053)', () => {
    expect(level.instructionHalves!.text).toBe(
      'Evet dersen sol taraftaki, hayır dersen sağ taraftaki tuşlara bas.',
    );
    expect(level.instructionTriangle!.text).toBe(
      'Evet dersen yeşil üçgene, hayır dersen mavi kareye dokun.',
    );
  });

  it('{ad} yalnız satır başında "{ad}, "; başka yer tutucu yok', () => {
    for (const l of lines) {
      const bare = l.text.replace(/^\{ad\}, /, '');
      expect(bare, l.id).not.toMatch(/[{}]/);
      expect(bare.trim(), l.id).toBe(bare);
      expect(bare[0]?.toLocaleUpperCase('tr'), l.id).toMatch(/\p{Lu}/u);
    }
  });

  it('adla seslenme alt konu başına 2-4 satır', () => {
    for (const sub of level.subtopics) {
      const n = linesOf(sub.steps).filter((l) =>
        l.text.startsWith('{ad}'),
      ).length;
      expect(n, sub.id).toBeGreaterThanOrEqual(2);
      expect(n, sub.id).toBeLessThanOrEqual(4);
    }
  });

  it('satırlar kısa: en çok 10 kelime, özet 14', () => {
    const recaps = new Set(
      steps.filter((s) => s.kind === 'recap').map((s) => s.id),
    );
    for (const l of lines) {
      expect(words(l.text), l.id).toBeLessThanOrEqual(
        recaps.has(l.id) ? 14 : 10,
      );
    }
  });

  it('bir örnek yalnız bir alt konuda geçer', () => {
    const names = steps.filter((s) => s.kind === 'name');
    const used = names.map((s) => s.image);
    expect(new Set(used).size).toBe(used.length);
  });

  it('count 1-10, sound için item ve doğal ses var (D-044, D-045)', () => {
    for (const s of steps) {
      if (s.count !== undefined) {
        expect(Number.isInteger(s.count), s.id).toBe(true);
        expect(s.count, s.id).toBeGreaterThanOrEqual(1);
        expect(s.count, s.id).toBeLessThanOrEqual(10);
      }
      if (s.sound) {
        expect(s.kind, s.id).toBe('fact');
        expect(items.find((i) => i.id === s.item)?.sound, s.id).toBeTruthy();
      }
    }
  });

  it('sesli bilgi satırı yalnız doğal sesi olan öğede; ses olan öğe sesini alır', () => {
    for (const s of steps) {
      if (s.kind === 'fact' && s.item) expect(s.sound, s.id).toBe(true);
      if (s.kind !== 'fact') expect(s.sound, s.id).toBeUndefined();
    }
  });

  it('görsel var, ≤ 50 KB, lisans listesinde', () => {
    const md = readFileSync(join(root, 'assets/LICENSES.md'), 'utf8');
    for (const image of images) {
      const f = join(root, 'public', image!);
      expect(existsSync(f), image).toBe(true);
      expect(statSync(f).size, image).toBeLessThanOrEqual(50 * 1024);
      expect(md, image).toContain(`\`public/${image}\``);
    }
  });

  it.runIf(withAudio.includes(topic))(
    'her satırın sesi var; dosya ve toplam boyut sınırları (D-039, D-046)',
    () => {
      const dir = join(
        root,
        'public',
        dirname(learnClipPath('tr', topic, 2, 'x')),
      );
      const files = readdirSync(dir).filter((f) => f.endsWith('.mp3'));
      expect(files.sort()).toEqual(lines.map((l) => `${l.id}.mp3`).sort());
      const recaps = new Set(
        steps.filter((s) => s.kind === 'recap').map((s) => `${s.id}.mp3`),
      );
      // D-046: yalnız sayılar konusunun sayma cümleleri ("bir, iki…") 90 KB
      const counting = new Set(
        topic === 'numbers'
          ? lines
              .filter((l) => /bir, iki/i.test(l.text))
              .map((l) => `${l.id}.mp3`)
          : [],
      );
      let total = 0;
      for (const f of files) {
        const large = recaps.has(f) || counting.has(f);
        const size = statSync(join(dir, f)).size;
        expect(size, f).toBeLessThanOrEqual((large ? 90 : 60) * 1024);
        total += size;
      }
      // Konu başına sınır (D-045: 4 MB'tan başlar, gerekirse yükseltilir;
      // F8-A yönergeleriyle 4,5 MB): konunun sesleri + kendi görselleri
      for (const image of new Set(images)) {
        total += statSync(join(root, 'public', image!)).size;
      }
      expect(total).toBeLessThanOrEqual(4.5 * 1024 * 1024);
    },
  );
});

describe('öğrenme içeriği: konular arası', () => {
  it('anlatımı olmayan yaş ya da bilinmeyen konu null', () => {
    expect(getLearnLevel('colors', 5)).toBeNull();
    expect(getLearnLevel('animals', 4)).toBeNull();
    expect(getLearnLevel('nope' as TopicId, 2)).toBeNull();
  });

  it('dört konu ve Harfler kayıtlı', () => {
    expect(Object.keys(LEARN).sort()).toEqual([
      'animals',
      'colors',
      'letters',
      'numbers',
      'vehicles',
    ]);
  });

  it('sayılar: her örneğin count değeri alt konunun sayısına eşit, rakam görseli', () => {
    const level = getLearnLevel('numbers', 2)!;
    for (const sub of level.subtopics) {
      const value = NUMBERS.find((n) => n.id === sub.id)!.value;
      const examples = sub.steps.filter(
        (s) => s.kind === 'name' || s.kind === 'fact' || s.kind === 'question',
      );
      expect(examples.length, sub.id).toBeGreaterThan(0);
      for (const s of examples) expect(s.count, s.id).toBe(value);
      for (const s of sub.steps.filter(
        (x) => x.kind === 'subject' || x.kind === 'recap',
      )) {
        expect(s.count, s.id).toBeUndefined();
      }
    }
  });

  it('kullanılmayan öğrenme görseli yok (bütün konuların birleşimi)', () => {
    const all = new Set(
      Object.values(LEARN).flatMap((levels) =>
        (levels ?? []).flatMap((l) => [
          l.intro.image,
          l.outro.image,
          ...l.subtopics.flatMap((s) => s.steps.map((x) => x.image)),
        ]),
      ),
    );
    const own: string[] = [
      ...OWN_LETTERS.sections.flatMap((s) =>
        s.steps.flatMap((x) => x.image ?? []),
      ),
      ...answerImages,
      ...Object.values(ARROW_PATHS),
      ...allMoves.map(([, , m]) => m.image),
    ];
    for (const f of readdirSync(join(root, 'public/assets/img/learn'))) {
      const path = `assets/img/learn/${f}`;
      expect(all.has(path) || own.includes(path), f).toBe(true);
    }
  });
});

describe('hareket içeriği (F8-G)', () => {
  const lines = [
    MOVES.instructionUp,
    MOVES.instructionDown,
    MOVES.instructionTouch,
    MOVES.instructionSpace,
    MOVES.instructionCircle,
    ...allMoves.flatMap(([, , m]) => [m.request, m.done]),
  ];
  const levels = Object.entries(LEARN).flatMap(([topic, list]) =>
    list!.map((level) => [topic as LearnTopicId, level] as const),
  );

  it('her konunun her bölümünde tam bir hareket', () => {
    // `own-letters`: ad harfi bölümleri (F8-F), seviye değil
    expect(Object.keys(MOVES.topics).sort()).toEqual(
      [...Object.keys(LEARN), 'own-letters'].sort(),
    );
    for (const [topic, level] of levels) {
      expect(Object.keys(MOVES.topics[topic]).sort(), topic).toEqual(
        level.subtopics.map((s) => s.id).sort(),
      );
    }
    expect(Object.keys(MOVES.topics['own-letters'])).toEqual(
      OWN_LETTERS.sections.map((s) => s.id),
    );
    expect(allMoves).toHaveLength(33 + OWN_LETTERS.sections.length);
  });

  it('görsel o bölümün adımlarında geçer', () => {
    for (const [topic, level] of levels) {
      for (const sub of level.subtopics) {
        expect(
          sub.steps.map((s) => s.image),
          `${topic} ${level.age} ${sub.id}`,
        ).toContain(MOVES.topics[topic][sub.id]!.image);
      }
    }
  });

  it('komşu bölümler (sondan başa dahil) aynı türde değil', () => {
    for (const [topic, level] of levels) {
      const types = level.subtopics.map((s) => MOVES.topics[topic][s.id]!.type);
      types.forEach((type, i) => {
        expect(type, `${topic} ${i}`).not.toBe(types[(i + 1) % types.length]);
      });
    }
  });

  it('satır id benzersiz; metin kısa, yer tutucusuz, tek harfsiz', () => {
    expect(MOVES.lang).toBe('tr');
    // Ad harfi bölümü hazır kaydı aynı id ve metinle kullanabilir (F8-F)
    const byId = new Map(lines.map((l) => [l.id, l.text]));
    for (const l of lines) expect(l.text, l.id).toBe(byId.get(l.id));
    const mine = allMoves.flatMap(([topic, , m]) =>
      topic === 'own-letters' ? [] : [m.request.id, m.done.id],
    );
    expect(new Set(mine).size).toBe(mine.length);
    // 71 eski + D, F, H, I, J, L, N, R, Ü, Z
    expect(byId.size).toBe(91);
    for (const l of lines) {
      expect(l.id).toMatch(/^[a-z][a-z0-9-]*$/);
      expect(l.text, l.id).not.toMatch(/[{}]/);
      expect(l.text, l.id).not.toMatch(/(?<!\p{L})\p{Lu}(?![\p{L}'’])/u);
      expect(words(l.text), l.id).toBeLessThanOrEqual(10);
    }
  });

  it('yeni id `<konu>-<bölüm>-request|done`; eski 8 kayıt kendi adıyla', () => {
    const old: string[] = [];
    for (const [topic, sub, m] of allMoves) {
      // Hazır kayıt aynı id'yle (F8-F)
      if (topic === 'own-letters' && !m.request.id.startsWith(topic)) {
        continue;
      }
      if (m.request.id === `${topic}-${sub}-request`) {
        expect(m.done.id).toBe(`${topic}-${sub}-done`);
      } else old.push(m.request.id, m.done.id);
    }
    expect(old.sort()).toEqual(
      ['arms-down', 'arms-up', 'crouch', 'jump']
        .flatMap((id) => [`${id}-done`, `${id}-request`])
        .sort(),
    );
  });

  it('her satırın sesi var, ≤ 6 sn, ≤ 60 KB; toplam ≤ 2,5 MB; fazla yok', () => {
    const dir = join(root, 'public/assets/audio/tr/learn/moves');
    const files = readdirSync(dir).filter((f) => f.endsWith('.mp3'));
    expect(files.sort()).toEqual(
      [...new Set(lines.map((l) => `${l.id}.mp3`))].sort(),
    );
    const md = readFileSync(join(root, 'assets/LICENSES.md'), 'utf8');
    let total = 0;
    for (const f of files) {
      const { size } = statSync(join(dir, f));
      total += size;
      expect(size, f).toBeLessThanOrEqual(60 * 1024);
      // Sabit 64 kbps: 8000 bayt = 1 sn
      expect(size / 8000, f).toBeLessThanOrEqual(6);
      expect(md, f).toContain(`\`public/assets/audio/tr/learn/moves/${f}\``);
    }
    expect(total).toBeLessThanOrEqual(2.5 * 1024 * 1024);
  });

  it('görseller var, ≤ 50 KB, lisans listesinde', () => {
    const md = readFileSync(join(root, 'assets/LICENSES.md'), 'utf8');
    for (const image of [
      ...allMoves.map(([, , m]) => m.image),
      ...Object.values(ARROW_PATHS),
    ]) {
      const f = join(root, 'public', image);
      expect(existsSync(f), image).toBe(true);
      expect(statSync(f).size, image).toBeLessThanOrEqual(50 * 1024);
      expect(md, image).toContain(`\`public/${image}\``);
    }
  });
});

describe.each(topics)('harf soruları: %s, 3 yaş (F8-B)', (topic) => {
  const base = getLearnLevel(topic, 2)!;
  const level = getLearnLevel(topic, 3)!;
  const steps = level.subtopics.flatMap((s) => s.steps);
  const asked = questions(steps).map((q) => {
    if (q.answer !== 'letter') throw new Error(`harf sorusu değil: ${q.id}`);
    return q;
  });
  const own: LearnText[] = [
    level.instructionLetterTouch!,
    ...asked.flatMap((q) => [q, q.yes]),
  ];

  it('2 yaş satırları aynen; alt konu başına tek harf sorusu', () => {
    const plain = (list: readonly LearnStep[]) =>
      list
        .filter((s) => s.kind !== 'question')
        .map((s) => ({ id: s.id, text: s.text, image: s.image }));
    expect(level.subtopics.map((s) => s.id)).toEqual(
      base.subtopics.map((s) => s.id),
    );
    for (const [i, sub] of level.subtopics.entries()) {
      expect(plain(sub.steps), sub.id).toEqual(plain(base.subtopics[i]!.steps));
      expect(questions(sub.steps), sub.id).toHaveLength(1);
    }
  });

  it('miras satırlar 2 yaş sesini, yeni satırlar 3 yaşınkini kullanır', () => {
    const inherited = [
      level.intro,
      level.noAnswer,
      level.outro,
      ...steps.filter((s) => s.kind !== 'question'),
    ];
    for (const l of inherited) expect(l.audioAge, l.id).toBe(2);
    for (const l of own) expect(l.audioAge, l.id).toBeUndefined();
  });

  it('soru, kendi örneğinin bilgisinden hemen sonra gelir', () => {
    for (const q of asked) {
      expect(steps[steps.indexOf(q) - 1], q.id).toMatchObject({
        kind: 'fact',
        image: q.image,
      });
    }
  });

  it('harf, sözcüğün baş harfi; rakam, alt konunun sayısı; öbürü farklı', () => {
    for (const [i, q] of asked.entries()) {
      const sub = level.subtopics[i]!;
      expect(q.text, q.id).toContain(`${q.letter} tuşunu bulur musun?`);
      expect(q.other, q.id).toHaveLength(1);
      expect(q.other, q.id).not.toBe(q.letter);
      expect(matchesLetter({ key: q.other, code: '' }, q.letter), q.id).toBe(
        false,
      );
      if (topic === 'numbers') {
        const value = NUMBERS.find((n) => n.id === sub.id)!.value;
        expect(q.letter, q.id).toBe(String(value));
        expect(q.count, q.id).toBe(value);
      } else {
        const word = / (\S+) \S ile başlar/.exec(q.text)![1]!;
        expect(word[0]!.toLocaleUpperCase('tr'), q.id).toBe(q.letter);
      }
    }
  });

  it('satır id benzersiz ve ASCII; kısa', () => {
    const ids = [...linesOf(steps), level.instructionLetterTouch!].map(
      (l) => l.id,
    );
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of own) {
      expect(l.id).toMatch(/^[a-z][a-z0-9-]*$/);
      expect(words(l.text), l.id).toBeLessThanOrEqual(10);
    }
  });

  it('harf satırı işareti: ünsüz söylenen satırlar; ünlü tek dosya (D-068)', () => {
    const marked = own.filter((l) => l.letterLine).map((l) => l.id);
    expect(marked).toEqual(
      topic === 'numbers'
        ? []
        : asked
            .filter((q) => !VOWEL.test(q.letter))
            .flatMap((q) => [q.id, q.yes.id]),
    );
    const all = [level.intro, level.noAnswer, ...linesOf(steps), ...own];
    for (const l of all) expect(l.id).not.toMatch(/-sound$/);
  });

  it('her yeni satırın sesi var (harf satırında iki biçim), ≤ 60 KB', () => {
    const dir = join(
      root,
      'public',
      dirname(learnClipPath('tr', topic, 3, 'x')),
    );
    const files = existsSync(dir)
      ? readdirSync(dir).filter((f) => f.endsWith('.mp3'))
      : [];
    const wanted = own.flatMap((l) =>
      l.letterLine ? [`${l.id}.mp3`, `${l.id}-sound.mp3`] : [`${l.id}.mp3`],
    );
    expect(files.sort()).toEqual(wanted.sort());
    for (const f of files) {
      expect(statSync(join(dir, f)).size, f).toBeLessThanOrEqual(60 * 1024);
    }
  });
});

describe('öğrenme içeriği: Harfler, 3 yaş (F8-C)', () => {
  const level = getLearnLevel('letters', 3)!;
  const steps = level.subtopics.flatMap((s) => s.steps);
  const lines: LearnText[] = [
    level.intro,
    level.instructionLetterTouch!,
    level.noAnswer,
    level.outro,
    ...linesOf(steps),
  ];
  const own = lines.filter((l) => !l.from);
  const reused = lines.filter((l) => l.from);
  const visuals = [level.intro, level.outro, ...steps];
  const images = [...new Set(visuals.flatMap((l) => l.image ?? []))];

  it('yalnız 3 yaş; serbest modun konusu değil; grup sırası (D-060)', () => {
    expect(getLearnLevel('letters', 2)).toBeNull();
    expect(TOPICS.map((t) => t.id as string)).not.toContain('letters');
    expect(level.subtopics.map((s) => s.label).join(' ')).toBe(
      'A E O Ö K M B T S',
    );
  });

  it('satır id benzersiz ve ASCII; yer tutucu yalnız baştaki {ad}', () => {
    const ids = lines.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of lines) {
      expect(l.id).toMatch(/^[a-z][a-z0-9-]*$/);
      expect(l.id).not.toMatch(/-sound$/);
      expect(l.text.replace(/^\{ad\}, /, ''), l.id).not.toMatch(/[{}]/);
    }
  });

  it('tanıtım ve özette yazıyla büyük harf, örneklerde görsel', () => {
    expect(level.intro.glyph).toBe('A');
    expect(level.outro.glyph).toBe('A');
    for (const sub of level.subtopics) {
      for (const s of sub.steps) {
        const letterOnly = s.kind === 'subject' || s.kind === 'recap';
        expect(s.glyph, s.id).toBe(letterOnly ? sub.label : undefined);
        expect(Boolean(s.image), s.id).toBe(!letterOnly);
      }
    }
  });

  it('her harf: ≥ 5 ad/bilgi çifti o harfle başlar, bir harf sorusu', () => {
    for (const sub of level.subtopics) {
      const letter = sub.label!;
      expect(sub.steps[0]!.kind, sub.id).toBe('subject');
      expect(sub.steps.at(-1)!.kind, sub.id).toBe('recap');
      const inner = sub.steps.slice(1, -1);
      const pairs = inner.filter((s) => s.kind !== 'question');
      expect(pairs.length, sub.id).toBeGreaterThanOrEqual(10);
      for (let i = 0; i < pairs.length; i += 2) {
        const [name, fact] = [pairs[i]!, pairs[i + 1]!];
        expect([name.kind, fact.kind], name.id).toEqual(['name', 'fact']);
        expect(fact.image, fact.id).toBe(name.image);
        expect(fact.text.toLocaleUpperCase('tr')[0], fact.id).toBe(letter);
      }
      const [q, ...more] = questions(inner);
      expect(more, sub.id).toHaveLength(0);
      if (q?.answer !== 'letter') throw new Error(`harf sorusu yok: ${sub.id}`);
      expect(q.letter).toBe(letter);
      expect(q.other).not.toBe(letter);
      expect(q.text).toContain(`${letter} tuşunu bulur musun?`);
      expect(
        inner[
          inner.findIndex(
            (s) => s === sub.steps.find((x) => x.kind === 'question'),
          ) - 1
        ],
      ).toMatchObject({ kind: 'fact', image: (q as LearnStep).image });
    }
  });

  it('hazır sesli satır kaynağıyla aynı metin ve okunuş biçiminde (D-059)', () => {
    for (const l of reused) {
      const [topic, age, id] = l.from!.split('/');
      const source = getLearnLevel(topic as TopicId, Number(age!.slice(3)))!;
      const all: LearnText[] = [
        source.noAnswer,
        source.outro,
        source.instructionLetterTouch,
        ...linesOf(source.subtopics.flatMap((s) => s.steps)),
      ].flatMap((x) => x ?? []);
      const found =
        all.find((x) => x.id === id && !x.audioAge === (age === 'age3')) ??
        all.find((x) => x.id === id);
      expect(found?.text, l.from).toBe(l.text);
      expect(Boolean(l.letterLine), l.from).toBe(Boolean(found!.letterLine));
      const file = (suffix: string) =>
        join(root, `public/assets/audio/tr/learn/${l.from}${suffix}.mp3`);
      expect(existsSync(file('')), l.from).toBe(true);
      if (l.letterLine) expect(existsSync(file('-sound')), l.from).toBe(true);
    }
  });

  it('görseller var, ≤ 50 KB, lisans listesinde', () => {
    const md = readFileSync(join(root, 'assets/LICENSES.md'), 'utf8');
    for (const image of images) {
      const f = join(root, 'public', image);
      expect(existsSync(f), image).toBe(true);
      expect(statSync(f).size, image).toBeLessThanOrEqual(50 * 1024);
      expect(md, image).toContain(`\`public/${image}\``);
    }
  });

  it('her yeni satırın sesi var (harf satırında iki biçim); fazla dosya yok', () => {
    const dir = join(root, 'public/assets/audio/tr/learn/letters/age3');
    const wanted = own.flatMap((l) =>
      l.letterLine ? [`${l.id}.mp3`, `${l.id}-sound.mp3`] : [`${l.id}.mp3`],
    );
    const files = existsSync(dir)
      ? readdirSync(dir).filter((f) => f.endsWith('.mp3'))
      : [];
    expect(files.sort()).toEqual(wanted.sort());
    let total = 0;
    for (const f of files) {
      const size = statSync(join(dir, f)).size;
      expect(size, f).toBeLessThanOrEqual((/-recap/.test(f) ? 90 : 60) * 1024);
      total += size;
    }
    for (const image of images) {
      total += statSync(join(root, 'public', image)).size;
    }
    // D-045: konu başına sınır gerekirse yükseltilir; iki okunuş, 139 dosya
    expect(total).toBeLessThanOrEqual(6.5 * 1024 * 1024);
  });
});

describe('kendi adının harfi sesleri (F8-E)', () => {
  const dir = join(root, 'public/assets/audio/tr/learn/name/age3');

  it('28 harf (ünsüzde iki biçim), cevap ve yönerge; fazla dosya yok; ≤ 60 KB', () => {
    const wanted = [
      `${OWN_NAME.yes.id}.mp3`,
      `${OWN_NAME.instructionLetterTouch.id}.mp3`,
      ...OWN_NAME.questions.flatMap((q) =>
        VOWEL.test(q.letter)
          ? [`${q.id}.mp3`]
          : [`${q.id}.mp3`, `${q.id}-sound.mp3`],
      ),
    ];
    const files = existsSync(dir)
      ? readdirSync(dir).filter((f) => f.endsWith('.mp3'))
      : [];
    expect(files.sort()).toEqual(wanted.sort());
    for (const f of files) {
      expect(statSync(join(dir, f)).size, f).toBeLessThanOrEqual(60 * 1024);
    }
  });
});

describe('ad harfi bölümleri (F8-F)', () => {
  const md = readFileSync(join(root, 'assets/LICENSES.md'), 'utf8');
  const dir = join(root, 'public/assets/audio/tr/learn/own-letters/age3');
  const own = (l: LearnText) => !l.from;
  const wanted = (lines: readonly LearnText[]) =>
    lines
      .filter(own)
      .flatMap((l) =>
        l.letterLine ? [`${l.id}.mp3`, `${l.id}-sound.mp3`] : [`${l.id}.mp3`],
      );
  const all = OWN_LETTERS.sections.flatMap((s) => s.steps);

  it('3 yaş, TR; 9 harfin dışında C Ç D F G H I İ J L N P R Ş U Ü V Y Z; id benzersiz', () => {
    expect([OWN_LETTERS.age, OWN_LETTERS.lang]).toEqual([3, 'tr']);
    expect(OWN_LETTERS.sections.map((s) => [s.id, s.letter])).toEqual([
      ['c', 'C'],
      ['c-cedilla', 'Ç'],
      ['d', 'D'],
      ['f', 'F'],
      ['g', 'G'],
      ['h', 'H'],
      ['i-dotless', 'I'],
      ['i-dotted', 'İ'],
      ['j', 'J'],
      ['l', 'L'],
      ['n', 'N'],
      ['p', 'P'],
      ['r', 'R'],
      ['s-cedilla', 'Ş'],
      ['u', 'U'],
      ['u-umlaut', 'Ü'],
      ['v', 'V'],
      ['y', 'Y'],
      ['z', 'Z'],
    ]);
    const nine = getLearnLevel('letters', 3)!.subtopics;
    const taken = new Set(nine.flatMap((s) => s.steps.map((x) => x.id)));
    const ids = all.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^[a-z][a-z0-9-]*$/);
      expect(id).not.toMatch(/-sound$/);
      expect(taken.has(id), id).toBe(false);
    }
  });

  it.each(OWN_LETTERS.sections)(
    '$letter: tanıtım, ≥ 5 örnek (N ≥ 4; I, J, Ü ≥ 3) o harfle, özet; soru yok',
    ({ letter, steps }) => {
      const [first, ...rest] = steps;
      const last = rest.pop()!;
      expect(first).toMatchObject({ kind: 'subject', glyph: letter });
      expect(last).toMatchObject({ kind: 'recap', glyph: letter });
      // F8-F ölçüt 4: ad + bilgi çifti
      expect(rest.length).toBeGreaterThanOrEqual(
        'IJÜ'.includes(letter) ? 6 : letter === 'N' ? 8 : 10,
      );
      // Ünlü tek dosya (D-068): harf satırı işareti yalnız ünsüzde
      const marked = 'IİUÜ'.includes(letter) ? undefined : true;
      for (let i = 0; i < rest.length; i += 2) {
        const [name, fact] = [rest[i]!, rest[i + 1]!];
        expect([name.kind, fact.kind], name.id).toEqual(['name', 'fact']);
        expect(fact.image, fact.id).toBe(name.image);
        expect(fact.text.toLocaleUpperCase('tr')[0], fact.id).toBe(letter);
        expect(name.letterLine, name.id).toBeUndefined();
        expect(fact.letterLine, fact.id).toBe(marked);
      }
      expect([first!.letterLine, last.letterLine]).toEqual([marked, marked]);
    },
  );

  it('hazır sesli satır kaynağıyla aynı metin ve görselde', () => {
    for (const l of all.filter((x) => x.from)) {
      const [topic, age, id] = l.from!.split('/');
      const source = getLearnLevel(topic as TopicId, Number(age!.slice(3)))!;
      const found = source.subtopics
        .flatMap((s) => s.steps)
        .find((x) => x.id === id);
      expect(found, l.from).toMatchObject({ text: l.text, image: l.image });
      expect(
        existsSync(join(root, `public/assets/audio/tr/learn/${l.from}.mp3`)),
        l.from,
      ).toBe(true);
    }
  });

  it('görseller var, ≤ 50 KB, lisans listesinde; hareket kendi bölümünden', () => {
    for (const s of OWN_LETTERS.sections) {
      expect(s.steps.map((x) => x.image)).toContain(
        MOVES.topics['own-letters'][s.id]!.image,
      );
    }
    for (const image of new Set(all.flatMap((s) => s.image ?? []))) {
      const f = join(root, 'public', image);
      expect(existsSync(f), image).toBe(true);
      expect(statSync(f).size, image).toBeLessThanOrEqual(50 * 1024);
      expect(md, image).toContain(`\`public/${image}\``);
    }
  });

  it.each(OWN_LETTERS.sections)(
    '$letter: her yeni satırın sesi var (harf satırında iki biçim), lisanslı',
    ({ id, steps }) => {
      const files = existsSync(dir) ? readdirSync(dir) : [];
      const mine = files.filter(
        (f) =>
          f.startsWith(`${id}-`) &&
          (id !== 'c' || !f.startsWith('c-cedilla-')) &&
          (id !== 'u' || !f.startsWith('u-umlaut-')),
      );
      expect(mine.sort()).toEqual(wanted(steps).sort());
      for (const f of mine) {
        const size = statSync(join(dir, f)).size;
        expect(size, f).toBeLessThanOrEqual(
          (/-recap/.test(f) ? 90 : 60) * 1024,
        );
        // Sabit 64 kbps: 8000 bayt = 1 sn
        expect(size / 8000, f).toBeLessThanOrEqual(/-recap/.test(f) ? 10.5 : 6);
        expect(md, f).toContain(
          `\`public/assets/audio/tr/learn/own-letters/age3/${f}\``,
        );
      }
    },
  );

  it('fazla dosya yok; sesler + yeni görseller ≤ 11 MB', () => {
    const files = existsSync(dir) ? readdirSync(dir) : [];
    const names = new Set(wanted(all));
    for (const f of files) expect(names.has(f), f).toBe(true);
    const nine = new Set(
      Object.values(LEARN).flatMap((levels) =>
        (levels ?? []).flatMap((l) =>
          l.subtopics.flatMap((s) => s.steps.map((x) => x.image)),
        ),
      ),
    );
    const images = new Set(
      all.flatMap((s) => (s.image && !nine.has(s.image) ? [s.image] : [])),
    );
    const total =
      files.reduce((n, f) => n + statSync(join(dir, f)).size, 0) +
      [...images].reduce(
        (n, i) => n + statSync(join(root, 'public', i)).size,
        0,
      );
    expect(total).toBeLessThanOrEqual(11 * 1024 * 1024);
  });
});
