// Kelime sesi üretimi: Gemini TTS (düz REST) + yerel ffmpeg. Çalıştırma: pnpm gen:audio
// Anahtar yalnız burada, Node'un env-file seçeneğiyle ortamdan okunur; src/ bu dosyayı import edemez.
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ENDPOINT,
  MODEL,
  buildRequest,
  extractAudioBase64,
  ffmpegArgs,
  outputPath,
  parseArgs,
  shouldSkip,
  spokenText,
} from './lib.ts';
import type { ContentItem, Lang } from './lib.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const MAX_CALLS = 60;

function fail(msg: string): never {
  console.error(`HATA: ${msg}`);
  process.exit(1);
}

function checkFfmpeg(): void {
  const r = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' });
  if (r.error || r.status !== 0)
    fail('ffmpeg bulunamadı. Kurun (macOS: brew install ffmpeg).');
}

async function synth(
  text: string,
  voice: string,
  lang: Lang,
  languageCode: string | null,
): Promise<Buffer> {
  const key = process.env['GEMINI_API_KEY'];
  if (!key)
    fail(
      'GEMINI_API_KEY tanımlı değil. Yerel anahtar dosyasında tanımlayın (pnpm gen:audio okur).',
    );
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify(
      buildRequest(text, voice, lang, languageCode ? { languageCode } : {}),
    ),
  });
  if (!res.ok) {
    const body = (await res.text()).slice(0, 300).replaceAll(key, '***');
    fail(`Gemini isteği başarısız: HTTP ${res.status} ${body}`);
  }
  const b64 = extractAudioBase64(await res.json());
  if (!b64) fail('Yanıtta ses verisi bulunamadı.');
  return Buffer.from(b64, 'base64');
}

function toMp3(wav: Buffer, dest: string): void {
  mkdirSync(dirname(dest), { recursive: true });
  const tmp = `${dest}.tmp.wav`;
  writeFileSync(tmp, wav);
  const r = spawnSync('ffmpeg', ffmpegArgs(tmp, dest), { encoding: 'utf8' });
  rmSync(tmp, { force: true });
  if (r.status !== 0) fail(`ffmpeg başarısız: ${r.stderr}`);
}

function loadItems(): Map<string, ContentItem> {
  const map = new Map<string, ContentItem>();
  for (const topic of ['animals']) {
    const items = JSON.parse(
      readFileSync(join(ROOT, 'content', `${topic}.json`), 'utf8'),
    ) as ContentItem[];
    for (const it of items) map.set(`${topic}.${it.id}`, it);
  }
  return map;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  checkFfmpeg();
  const items = loadItems();

  if (args.sample) {
    const item = items.get(args.sample);
    if (!item) fail(`Öğe yok: ${args.sample}`);
    const dir = args.out
      ? resolve(args.out)
      : join(ROOT, 'scripts', 'audio', 'samples');
    const dest = join(dir, `${item.id}-${args.voice}.mp3`);
    toMp3(
      await synth(
        spokenText(item.tr, 'tr'),
        args.voice,
        'tr',
        args.languageCode,
      ),
      dest,
    );
    console.log(`${args.voice}: ${dest}`);
    return;
  }

  const jobs: { lang: Lang; item: ContentItem; dest: string }[] = [];
  for (const [key, item] of items) {
    if (args.only && args.only !== key) continue;
    const topic = key.split('.')[0] ?? '';
    const dest = outputPath(ROOT, 'tr', topic, item.id);
    if (shouldSkip(existsSync(dest), args.force)) continue;
    jobs.push({ lang: 'tr', item, dest });
  }
  if (jobs.length > MAX_CALLS)
    fail(`${jobs.length} çağrı, sınır ${MAX_CALLS}. Serkan onayı gerekir.`);
  console.log(`Model ${MODEL}, ses ${args.voice}, ${jobs.length} dosya.`);
  for (const j of jobs) {
    toMp3(
      await synth(
        spokenText(j.item.tr, j.lang),
        args.voice,
        j.lang,
        args.languageCode,
      ),
      j.dest,
    );
    console.log(`yazıldı: ${j.dest}`);
  }
}

await main();
