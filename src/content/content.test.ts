import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TOPICS, getTopic, itemKey } from './index';

const root = join(__dirname, '../..');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe('içerik', () => {
  for (const topic of TOPICS) {
    describe(topic.id, () => {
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
          const f = join(root, 'public', i.image);
          expect(i.image).toBe(`assets/img/${topic.id}/${i.id}.svg`);
          expect(existsSync(f), f).toBe(true);
          expect(statSync(f).size).toBeLessThanOrEqual(50 * 1024);
        }
      });
    });
  }

  it('itemKey ve getTopic', () => {
    expect(itemKey('animals', 'cow')).toBe('animals.cow');
    expect(getTopic('animals').items.length).toBeGreaterThanOrEqual(10);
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
