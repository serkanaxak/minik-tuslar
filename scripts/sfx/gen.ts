// Doğal ses üretimi (D-022, D-026): Commons'tan ham dosyayı indirir (git dışı), ffmpeg ile
// keser, fade ve loudness uygular. Çalıştırma: node scripts/sfx/gen.ts [--only animals.cow]
// Kaynak listesi: src/content/sfx-credits.json (ebeveyn ekranı atıfları da oradan).
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import {
  encodeArgs,
  gainDb,
  measureArgs,
  parseLoudness,
} from '../audio/lib.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const RAW = join(ROOT, 'scripts', 'sfx', 'raw');

interface Source {
  /** konu.id */
  key: string;
  /** ham dosyanın indirme adresi */
  url: string;
  /** kesitin başlangıcı ve en çok süresi (sn) */
  start: number;
  length: number;
}

function ffmpeg(args: string[]): string {
  const r = spawnSync('ffmpeg', args, { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffmpeg başarısız: ${r.stderr}`);
  return r.stderr;
}

async function download(url: string): Promise<string> {
  const dest = join(RAW, basename(decodeURIComponent(url)));
  if (existsSync(dest)) return dest;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'MiniKeysAssetFetch/1.0 (generic client)' },
  });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  await setTimeout(3000);
  return dest;
}

/** Kesit, mono, baş/son sessizlik kırpma, kısa fade-in ve daha uzun fade-out. */
function cutArgs(input: string, output: string, s: Source): string[] {
  const trim =
    'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02';
  const filter = [
    trim,
    'areverse',
    trim,
    'afade=t=in:d=0.25',
    'areverse',
    'afade=t=in:d=0.05',
  ];
  return [
    '-hide_banner',
    '-nostats',
    '-y',
    '-ss',
    String(s.start),
    '-t',
    String(s.length),
    '-i',
    input,
    '-af',
    filter.join(','),
    '-ac',
    '1',
    '-ar',
    '44100',
    output,
  ];
}

const only = process.argv.includes('--only')
  ? process.argv[process.argv.indexOf('--only') + 1]
  : null;
const sources = JSON.parse(
  readFileSync(join(ROOT, 'src', 'content', 'sfx-credits.json'), 'utf8'),
) as Source[];

mkdirSync(RAW, { recursive: true });
for (const s of sources.filter((x) => !only || x.key === only)) {
  const [topic, id] = s.key.split('.') as [string, string];
  const dest = join(ROOT, 'public', 'assets', 'sfx', topic, `${id}.mp3`);
  mkdirSync(dirname(dest), { recursive: true });
  const cut = join(RAW, `${s.key}.cut.wav`);
  ffmpeg(cutArgs(await download(s.url), cut, s));
  const gain = gainDb(parseLoudness(ffmpeg(measureArgs(cut))));
  ffmpeg(encodeArgs(cut, dest, gain));
  rmSync(cut);
  const out = parseLoudness(ffmpeg(measureArgs(dest)));
  console.log(
    `${s.key}: kazanç ${gain.toFixed(1)} dB -> ${out.lufs} LUFS, tepe ${out.peakDb} dBFS`,
  );
}
