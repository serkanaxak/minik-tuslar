import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

describe('anahtar koruması', () => {
  it('src/ içinde GEMINI geçmez (bu dosya hariç)', () => {
    const bad = files('src').filter(
      (f) =>
        !f.endsWith('guard.test.ts') &&
        readFileSync(f, 'utf8').includes('GEMINI'),
    );
    expect(bad).toEqual([]);
  });
});
