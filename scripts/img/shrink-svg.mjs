// 50 KB sınırını aşan üçüncü taraf SVG'yi küçültür: yol komutları göreli ve 2 ondalıklı yazılır.
// Kullanım: node scripts/img/shrink-svg.mjs <dosya.svg>
import { readFileSync, writeFileSync } from 'node:fs';

const fmt = (n) => String(Number(n.toFixed(2))).replace(/^(-?)0\./, '$1.');
const join = (nums) => nums.map(fmt).join(' ').replace(/ -/g, '-');

function relative(d) {
  if (/[^MLHVCZ\d\s,.e+-]/.test(d))
    throw new Error('desteklenmeyen yol komutu');
  const r = (n) => Math.round(n * 100) / 100;
  let x = 0;
  let y = 0;
  let start = [0, 0];
  let out = '';
  for (const [, cmd, args] of d.matchAll(/([MLHVCZ])([^MLHVCZ]*)/g)) {
    const a = (args.match(/-?(\d*\.)?\d+(e-?\d+)?/g) ?? []).map((n) => r(+n));
    if (cmd === 'Z') {
      [x, y] = start;
      out += 'z';
    } else if (cmd === 'H') {
      for (const nx of a) {
        out += 'h' + join([nx - x]);
        x = nx;
      }
    } else if (cmd === 'V') {
      for (const ny of a) {
        out += 'v' + join([ny - y]);
        y = ny;
      }
    } else {
      const size = cmd === 'C' ? 6 : 2;
      for (let i = 0; i < a.length; i += size) {
        const p = a.slice(i, i + size);
        const c = cmd === 'M' && i > 0 ? 'l' : cmd.toLowerCase();
        out += c + join(p.map((n, j) => n - (j % 2 ? y : x)));
        [x, y] = p.slice(-2);
        if (cmd === 'M' && i === 0) start = [x, y];
      }
    }
  }
  return out;
}

const file = process.argv[2];
const svg = readFileSync(file, 'utf8');
writeFileSync(
  file,
  svg.replace(/ d="([^"]*)"/g, (_, d) => ` d="${relative(d)}"`),
);
