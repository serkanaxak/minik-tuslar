import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { learnClipPath } from '../domain/learn';
import { COLORS, getTopic } from './index';
import type { TopicId } from './index';
import { ANSWER_IMAGES, LEARN, getLearnLevel } from './learn';
import type { LearnStep, LearnText } from './learn';

const root = join(__dirname, '../..');
const topic: TopicId = 'colors';
const level = getLearnLevel(topic, 2)!;
const steps = level.subtopics.flatMap((s) => s.steps);
const questions = (list: readonly LearnStep[]) =>
  list.flatMap((s) => (s.kind === 'question' ? [s] : []));
const shared = [
  level.intro,
  level.instructionShapes,
  level.instructionKeys,
  level.noAnswer,
  level.outro,
];
const linesOf = (list: readonly LearnStep[]): LearnText[] => [
  ...list,
  ...questions(list).flatMap((q) => [q.yes, q.no]),
];
const lines = [...shared, ...linesOf(steps)];
const images = [
  level.intro.image,
  level.outro.image,
  ...steps.map((s) => s.image),
  ...Object.values(ANSWER_IMAGES).flatMap((a) => [a.yes, a.no]),
];
const words = (text: string) => text.replace('{ad}, ', '').split(/\s+/).length;

describe('öğrenme içeriği: renkler, 2 yaş, TR', () => {
  it('seviye ve ortak satırlar', () => {
    expect(level.lang).toBe('tr');
    expect(shared.map((l) => l.id)).toEqual([
      'intro',
      'instruction-shapes',
      'instruction-keys',
      'no-answer',
      'outro',
    ]);
  });

  it('anlatımı olmayan konu ya da yaş null', () => {
    expect(getLearnLevel('animals', 2)).toBeNull();
    expect(getLearnLevel('colors', 3)).toBeNull();
  });

  it('alt konular colors.json ile aynı id ve sırada', () => {
    expect(level.subtopics.map((s) => s.id)).toEqual(COLORS.map((c) => c.id));
  });

  it('satır id benzersiz ve ASCII', () => {
    const ids = lines.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z][a-z0-9-]*$/);
  });

  it('her renk: color, ≥ 5 name/fact çifti, bir soru, sonda recap', () => {
    for (const sub of level.subtopics) {
      const color = COLORS.find((c) => c.id === sub.id)!;
      const [first, ...rest] = sub.steps;
      const last = rest.pop()!;
      expect(first, sub.id).toMatchObject({
        kind: 'subject',
        image: color.image,
      });
      expect(last, sub.id).toMatchObject({
        kind: 'recap',
        image: color.image,
      });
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

  it('cevap yolu şekille başlar ve renkten renge değişir', () => {
    expect(questions(steps).map((q) => q.answer)).toEqual(
      COLORS.map((_, i) => (i % 2 ? 'keys' : 'shapes')),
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

  it('adla seslenme renk başına 2-4 satır (onaylı sarı örneği 4)', () => {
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

  it('bir örnek yalnız bir renkte geçer', () => {
    const names = steps.filter((s) => s.kind === 'name');
    const used = names.map((s) => s.image);
    expect(new Set(used).size).toBe(used.length);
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
    for (const f of readdirSync(join(root, 'public/assets/img/learn'))) {
      const path = `assets/img/learn/${f}`;
      expect(all.has(path) || images.includes(path), f).toBe(true);
    }
  });

  it('count 1-10, sound için item ve doğal ses var; grup id çakışmaz (D-044, D-045)', () => {
    for (const [id, levels] of Object.entries(LEARN)) {
      const items = getTopic(id as TopicId).items;
      for (const l of levels ?? []) {
        for (const sub of l.subtopics) {
          const group = !items.some((i) => i.id === sub.id);
          if (group) expect(sub.id, sub.id).toMatch(/^[a-z][a-z0-9-]*$/);
          for (const s of sub.steps) {
            if (s.count !== undefined) {
              expect(Number.isInteger(s.count), s.id).toBe(true);
              expect(s.count, s.id).toBeGreaterThanOrEqual(1);
              expect(s.count, s.id).toBeLessThanOrEqual(10);
            }
            if (s.sound) {
              const item = items.find((i) => i.id === s.item);
              expect(item?.sound, s.id).toBeTruthy();
            }
          }
        }
      }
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

  it('her satırın sesi var; dosya ve toplam boyut sınırları (D-039)', () => {
    const dir = join(
      root,
      'public',
      dirname(learnClipPath('tr', 'colors', 2, 'x')),
    );
    const files = readdirSync(dir).filter((f) => f.endsWith('.mp3'));
    expect(files.sort()).toEqual(lines.map((l) => `${l.id}.mp3`).sort());
    const recaps = new Set(
      steps.filter((s) => s.kind === 'recap').map((s) => `${s.id}.mp3`),
    );
    const sizeOf = (path: string) => statSync(path).size;
    let total = 0;
    for (const f of files) {
      const size = sizeOf(join(dir, f));
      expect(size, f).toBeLessThanOrEqual((recaps.has(f) ? 90 : 60) * 1024);
      total += size;
    }
    const imageDir = join(root, 'public/assets/img/learn');
    for (const f of readdirSync(imageDir)) total += sizeOf(join(imageDir, f));
    expect(total).toBeLessThanOrEqual(4 * 1024 * 1024);
  });
});
