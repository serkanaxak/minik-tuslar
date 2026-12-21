import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { learnClipPath } from '../domain/learn';
import { COLORS, NUMBERS, getTopic } from './index';
import type { TopicId } from './index';
import {
  ANSWER_PATHS,
  ARROW_PATHS,
  LEARN,
  MOVES,
  getLearnLevel,
} from './learn';
import type { LearnStep, LearnText } from './learn';

const root = join(__dirname, '../..');
const topics: TopicId[] = ['colors', 'animals', 'vehicles', 'numbers'];
/** Sesi tamam ve sınır içindeki konular. */
const withAudio: TopicId[] = ['colors', 'animals', 'vehicles', 'numbers'];

const questions = (list: readonly LearnStep[]) =>
  list.flatMap((s) => (s.kind === 'question' ? [s] : []));
const linesOf = (list: readonly LearnStep[]): LearnText[] => [
  ...list,
  ...questions(list).flatMap((q) => [q.yes, q.no]),
];
const words = (text: string) => text.replace('{ad}, ', '').split(/\s+/).length;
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
  const lines = [...shared, ...linesOf(steps)];
  const images = [
    ...allImages(topic),
    ...Object.values(ANSWER_PATHS).flatMap((a) => [a.yes, a.no]),
  ];
  const items = getTopic(topic).items;
  const isGroup = (id: string) => !items.some((i) => i.id === id);

  it('seviye ve ortak satırlar', () => {
    expect(level.lang).toBe('tr');
    expect(shared.map((l) => l.id)).toEqual([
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
    expect(level.instructionHalves.text).toBe(
      'Evet dersen sol taraftaki, hayır dersen sağ taraftaki tuşlara bas.',
    );
    expect(level.instructionTriangle.text).toBe(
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
      const f = join(root, 'public', image);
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
        total += statSync(join(root, 'public', image)).size;
      }
      expect(total).toBeLessThanOrEqual(4.5 * 1024 * 1024);
    },
  );
});

describe('öğrenme içeriği: konular arası', () => {
  it('anlatımı olmayan yaş ya da bilinmeyen konu null', () => {
    expect(getLearnLevel('colors', 3)).toBeNull();
    expect(getLearnLevel('animals', 3)).toBeNull();
    expect(getLearnLevel('nope' as TopicId, 2)).toBeNull();
  });

  it('üç yeni konu kayıtlı', () => {
    expect(Object.keys(LEARN).sort()).toEqual([
      'animals',
      'colors',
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
      ...Object.values(ANSWER_PATHS).flatMap((a) => [a.yes, a.no]),
      ...Object.values(ARROW_PATHS),
      ...MOVES.moves.map((m) => m.image),
    ];
    for (const f of readdirSync(join(root, 'public/assets/img/learn'))) {
      const path = `assets/img/learn/${f}`;
      expect(all.has(path) || own.includes(path), f).toBe(true);
    }
  });
});

describe('hareket içeriği (F8-D)', () => {
  const lines = [
    MOVES.instructionUp,
    MOVES.instructionDown,
    MOVES.instructionTouch,
    ...MOVES.moves.flatMap((m) => [m.request, m.done]),
  ];

  it('satır id benzersiz; metin kısa, yer tutucusuz (konudan bağımsız)', () => {
    expect(MOVES.lang).toBe('tr');
    const ids = lines.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of lines) {
      expect(l.id).toMatch(/^[a-z][a-z0-9-]*$/);
      expect(l.text, l.id).not.toMatch(/[{}]/);
      expect(words(l.text), l.id).toBeLessThanOrEqual(10);
    }
  });

  it('her satırın sesi var, ≤ 60 KB; fazla dosya yok', () => {
    const dir = join(root, 'public/assets/audio/tr/learn/moves');
    const files = readdirSync(dir).filter((f) => f.endsWith('.mp3'));
    expect(files.sort()).toEqual(lines.map((l) => `${l.id}.mp3`).sort());
    const md = readFileSync(join(root, 'assets/LICENSES.md'), 'utf8');
    for (const f of files) {
      expect(statSync(join(dir, f)).size, f).toBeLessThanOrEqual(60 * 1024);
      expect(md, f).toContain(`\`public/assets/audio/tr/learn/moves/${f}\``);
    }
  });

  it('görseller var, ≤ 50 KB, lisans listesinde', () => {
    const md = readFileSync(join(root, 'assets/LICENSES.md'), 'utf8');
    for (const image of [
      ...MOVES.moves.map((m) => m.image),
      ...Object.values(ARROW_PATHS),
    ]) {
      const f = join(root, 'public', image);
      expect(existsSync(f), image).toBe(true);
      expect(statSync(f).size, image).toBeLessThanOrEqual(50 * 1024);
      expect(md, image).toContain(`\`public/${image}\``);
    }
  });
});
