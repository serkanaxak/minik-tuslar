// public/icons/icon.svg'den PNG ikonları üretir: node scripts/gen-icons.mjs
import sharp from 'sharp';

const svg = 'public/icons/icon.svg';
await sharp(svg).resize(192, 192).png().toFile('public/icons/icon-192.png');
await sharp(svg).resize(512, 512).png().toFile('public/icons/icon-512.png');
// maskable: güvenli alan için şekil küçük, zemin tam dolu
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#fdf3e7"/><circle cx="256" cy="256" r="110" fill="#f6b8a8"/></svg>`;
await sharp(Buffer.from(maskable))
  .resize(512, 512)
  .png()
  .toFile('public/icons/maskable-512.png');
