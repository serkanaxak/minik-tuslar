import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COLORS } from './index';
import { getLearnLevel } from './learn';

const root = join(__dirname, '../..');
const level = getLearnLevel('colors', 2)!;
const steps = [
  level.intro,
  ...level.subtopics.flatMap((s) => s.steps),
  level.outro!,
];

describe('öğrenme içeriği: renkler, 2 yaş, TR', () => {
  it('seviye, giriş ve kapanış', () => {
    expect(level.lang).toBe('tr');
    expect(level.intro.text).toBe('Şimdi renkleri öğrenmeye başlıyoruz.');
    expect(level.outro?.text).toBe('Bugünlük bu kadar.');
  });

  it('anlatımı olmayan konu ya da yaş null', () => {
    expect(getLearnLevel('animals', 2)).toBeNull();
    expect(getLearnLevel('colors', 3)).toBeNull();
  });

  it('alt konular colors.json ile aynı id ve sırada', () => {
    expect(level.subtopics.map((s) => s.id)).toEqual(COLORS.map((c) => c.id));
  });

  it('adım id benzersiz ve ASCII', () => {
    const ids = steps.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z][a-z0-9-]*$/);
  });

  it('her alt konu: renk adımı, sonra ≥ 5 name/fact çifti', () => {
    for (const sub of level.subtopics) {
      const color = COLORS.find((c) => c.id === sub.id)!;
      const [first, ...rest] = sub.steps;
      expect(first, sub.id).toMatchObject({
        kind: 'color',
        image: color.image,
      });
      expect(rest.length, sub.id).toBeGreaterThanOrEqual(10);
      expect(rest.length % 2, sub.id).toBe(0);
      for (let i = 0; i < rest.length; i += 2) {
        const name = rest[i]!;
        const fact = rest[i + 1]!;
        expect(name.kind, name.id).toBe('name');
        expect(fact.kind, fact.id).toBe('fact');
        expect(fact.image, fact.id).toBe(name.image);
        expect(fact.text, fact.id).toContain(` ${color.tr} `);
      }
    }
  });

  it('bir örnek yalnız bir renkte geçer', () => {
    const names = steps.filter((s) => 'kind' in s && s.kind === 'name');
    const texts = names.map((s) => s.text);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it('kullanılmayan öğrenme görseli yok', () => {
    const used = new Set(steps.map((s) => s.image));
    for (const f of readdirSync(join(root, 'public/assets/img/learn'))) {
      expect(used, f).toContain(`assets/img/learn/${f}`);
    }
  });

  it('cümleler en çok 8 kelime', () => {
    for (const s of steps) {
      expect(s.text.split(/\s+/).length, s.id).toBeLessThanOrEqual(8);
    }
  });

  it('görsel var, ≤ 50 KB, lisans listesinde', () => {
    const md = readFileSync(join(root, 'assets/LICENSES.md'), 'utf8');
    for (const s of steps) {
      const f = join(root, 'public', s.image);
      expect(existsSync(f), s.image).toBe(true);
      expect(statSync(f).size, s.image).toBeLessThanOrEqual(50 * 1024);
      expect(md, s.image).toContain(`\`public/${s.image}\``);
    }
  });
});
