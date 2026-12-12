// Renk öğelerinin yumuşak daire görsellerini üretir (D-025). Renkler content/colors.json'daki `hex`.
// Kullanım: node scripts/img/gen-colors.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const colors = JSON.parse(
  readFileSync(new URL('content/colors.json', root), 'utf8'),
);
const out = new URL('public/assets/img/colors/', root);
mkdirSync(out, { recursive: true });

for (const { id, hex } of colors) {
  writeFileSync(
    new URL(`${id}.svg`, out),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <radialGradient id="light" cx="0.38" cy="0.35" r="0.7">
    <stop offset="0" stop-color="#fff" stop-opacity="0.35"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </radialGradient>
  <circle cx="16" cy="16" r="14" fill="${hex}"/>
  <circle cx="16" cy="16" r="14" fill="url(#light)"/>
</svg>
`,
  );
}
