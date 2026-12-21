import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COLORS, NUMBERS, TOPICS, getTopic, itemKey } from './index';
import imitations from './sfx-imitations.json';
import credits from './sfx-credits.json';

const root = join(__dirname, '../..');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const MIN_ITEMS = { animals: 39, colors: 8, vehicles: 12, numbers: 10 };

function expectImage(path: string, expected: string) {
  const f = join(root, 'public', path);
  expect(path).toBe(expected);
  expect(existsSync(f), f).toBe(true);
  expect(statSync(f).size, f).toBeLessThanOrEqual(50 * 1024);
}

describe('içerik', () => {
  it('konu sırası', () => {
    expect(TOPICS.map((t) => t.id)).toEqual(Object.keys(MIN_ITEMS));
  });

  for (const topic of TOPICS) {
    describe(topic.id, () => {
      it('öğe sayısı alt sınırın üstünde', () => {
        expect(topic.items.length).toBeGreaterThanOrEqual(MIN_ITEMS[topic.id]);
      });
      it('id benzersiz ve ASCII', () => {
        const ids = topic.items.map((i) => i.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const id of ids) expect(id).toMatch(/^[a-z][a-z0-9-]*$/);
      });
      it('kelimeler ve harfler tutarlı', () => {
        for (const i of topic.items) {
          expect(i.tr.trim()).not.toBe('');
          expect(i.en.trim()).not.toBe('');
          expect(i.letterTr).toBe(i.tr.toLocaleUpperCase('tr')[0]);
          expect(i.letterEn).toBe(i.en.toLocaleUpperCase('en')[0]);
        }
      });
      it('görsel dosyası var, ≤ 50 KB', () => {
        for (const i of topic.items) {
          expectImage(i.image, `assets/img/${topic.id}/${i.id}.svg`);
        }
      });
    });
  }

  it('her öğenin TR ve EN kelime sesi var, ≤ 40 KB', () => {
    for (const lang of ['tr', 'en']) {
      for (const topic of TOPICS) {
        for (const i of topic.items) {
          const f = join(
            root,
            `public/assets/audio/${lang}/${topic.id}/${i.id}.mp3`,
          );
          expect(existsSync(f), f).toBe(true);
          expect(statSync(f).size, f).toBeLessThanOrEqual(40 * 1024);
        }
      }
    }
  });

  it('doğal ses yolu sözleşmeye uyar, dosya var, ≤ 60 KB (D-022)', () => {
    const withSound: string[] = [];
    for (const topic of TOPICS) {
      for (const i of topic.items) {
        if (!i.sound) continue;
        withSound.push(itemKey(topic.id, i.id));
        expect(i.sound).toBe(`assets/sfx/${topic.id}/${i.id}.mp3`);
        const f = join(root, 'public', i.sound);
        expect(existsSync(f), f).toBe(true);
        expect(statSync(f).size, f).toBeLessThanOrEqual(60 * 1024);
      }
    }
    // Her doğal sesin atfı ya da kendi yansımamız kaydı var, sahipsiz kayıt yok.
    const sources = [...credits, ...imitations].map((c) => c.key);
    expect(sources.sort()).toEqual(withSound.sort());
  });

  it('doğal ses lisans satırı kaynak sayfayı, yazarı ve lisansı taşır', () => {
    const md = readFileSync(join(root, 'assets/LICENSES.md'), 'utf8');
    for (const c of credits) {
      const [topic, id] = c.key.split('.');
      const row = md
        .split('\n')
        .find((l) => l.includes(`\`public/assets/sfx/${topic}/${id}.mp3\``));
      expect(row, c.key).toContain(c.page);
      expect(row, c.key).toContain(c.author);
      expect(row, c.key).toContain(c.license.split(' ')[0]);
    }
  });

  it('yansıma lisans satırı kendi üretimimizi belirtir (D-018, D-026)', () => {
    const md = readFileSync(join(root, 'assets/LICENSES.md'), 'utf8');
    for (const c of imitations) {
      const path = `\`public/assets/sfx/${c.key.replace('.', '/')}.mp3\``;
      const row = md.split('\n').find((l) => l.includes(path));
      expect(row, c.key).toContain('kendi üretimimiz');
      expect(row, c.key).toContain('Tüm hakları saklıdır');
    }
  });

  it('renklerde hex ve nesne görseli', () => {
    for (const i of COLORS) {
      expect(i.hex).toMatch(/^#[0-9a-f]{6}$/);
      expectImage(i.altImage, `assets/img/colors/${i.id}-object.svg`);
    }
  });

  it('sayılarda value 1-10, id sırasıyla uyumlu', () => {
    const items = NUMBERS;
    expect(items.map((i) => i.value)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(items.map((i) => i.id).join(' ')).toBe(
      'one two three four five six seven eight nine ten',
    );
  });

  it('itemKey ve getTopic', () => {
    expect(itemKey('animals', 'cow')).toBe('animals.cow');
    expect(getTopic('vehicles').id).toBe('vehicles');
  });
});

describe('varlık lisansları', () => {
  const md = readFileSync(join(root, 'assets/LICENSES.md'), 'utf8');
  const rows = md.split('\n').filter((l) => l.startsWith('|'));
  const files = walk(join(root, 'public/assets')).map(
    (f) => 'public/' + f.slice(join(root, 'public/').length),
  );

  it('public/assets altındaki her dosya listeli ve lisansı izinli', () => {
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) {
      const row = rows.find((r) => r.includes('`' + f + '`'));
      expect(row, `${f} assets/LICENSES.md içinde yok`).toBeDefined();
      const ok =
        /\|\s*(CC0|CC-BY|CC-BY-SA|MIT)\s*\|/.test(row!) ||
        (row!.includes('kendi üretimimiz') &&
          row!.includes('Tüm hakları saklıdır'));
      expect(ok, `${f}: izinli olmayan lisans`).toBe(true);
    }
  });
});
