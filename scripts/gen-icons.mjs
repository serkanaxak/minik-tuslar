// assets/logo/simge.svg'den PNG ikonları üretir: node scripts/gen-icons.mjs
import sharp from 'sharp';

const svg = 'assets/logo/simge.svg';
// Zemin çizimde kenardan kenara doludur; maskable için ayrı şekil gerekmez.
// flatten: saydamlık kanalı kalmaz (apple-touch-icon ve maskable).
for (const [name, size] of [
  ['icon-192', 192],
  ['icon-512', 512],
  ['maskable-512', 512],
  ['apple-touch-icon', 180],
]) {
  await sharp(svg)
    .resize(size, size)
    .flatten({ background: '#cfe8f3' })
    .png()
    .toFile(`public/icons/${name}.png`);
}
