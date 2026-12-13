// Kelime sesi üretimi: Gemini TTS (düz REST) + yerel ffmpeg. Çalıştırma: pnpm gen:audio
// Anahtar yalnız burada, Node'un env-file seçeneğiyle ortamdan okunur; src/ bu dosyayı import edemez.
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import {
  ENDPOINT,
  MODEL,
  buildRequest,
  extractAudioBase64,
  encodeArgs,
  gainDb,
  measureArgs,
  parseLoudness,
  trimArgs,
  MAX_CALLS,
  ONOMATOPOEIA_STYLE,
  parseArgs,
  planImitations,
  planJobs,
  spokenText,
  withinLimit,
} from './lib.ts';
import type { ContentItem, Imitation, Lang } from './lib.ts';
import { createRequester } from './request.ts';

const REQUEST_GAP_MS = 6500;
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

function fail(msg: string): never {
  console.error(`HATA: ${msg}`);
  process.exit(1);
}

function checkFfmpeg(): void {
  const r = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' });
  if (r.error || r.status !== 0)
    fail('ffmpeg bulunamadı. Kurun (macOS: brew install ffmpeg).');
}

function webRequester(): (body: string) => Promise<unknown> {
  try {
    return createRequester(
      [process.env['GEMINI_API_KEY'], process.env['GEMINI_API_KEY_FALLBACK']],
      (key, body) =>
        fetch(ENDPOINT, {
          method: 'POST',
          headers: {
            'x-goog-api-key': key,
            'Content-Type': 'application/json',
          },
          body,
        }),
      console.log,
    );
  } catch (e) {
    fail((e as Error).message);
  }
}

async function synth(
  request: (body: string) => Promise<unknown>,
  text: string,
  voice: string,
  lang: Lang,
  languageCode: string | null,
  style?: string,
): Promise<Buffer> {
  let reply: unknown;
  try {
    reply = await request(
      JSON.stringify(
        buildRequest(text, voice, lang, {
          ...(languageCode ? { languageCode } : {}),
          ...(style ? { style } : {}),
        }),
      ),
    );
  } catch (e) {
    fail((e as Error).message);
  }
  const b64 = extractAudioBase64(reply);
  if (!b64) fail('Yanıtta ses verisi bulunamadı.');
  return Buffer.from(b64, 'base64');
}

function ffmpeg(args: string[]): string {
  const r = spawnSync('ffmpeg', args, { encoding: 'utf8' });
  if (r.status !== 0) fail(`ffmpeg başarısız: ${r.stderr}`);
  return r.stderr;
}

function toMp3(wav: Buffer, dest: string, fadeOut = 0): void {
  mkdirSync(dirname(dest), { recursive: true });
  const raw = `${dest}.raw.wav`;
  const trimmed = `${dest}.tmp.wav`;
  writeFileSync(raw, wav);
  ffmpeg(trimArgs(raw, trimmed, fadeOut));
  const gain = gainDb(parseLoudness(ffmpeg(measureArgs(trimmed))));
  ffmpeg(encodeArgs(trimmed, dest, gain));
  rmSync(raw, { force: true });
  rmSync(trimmed, { force: true });
}

function loadItems(): Map<string, { topic: string; item: ContentItem }> {
  const map = new Map<string, { topic: string; item: ContentItem }>();
  for (const file of readdirSync(join(ROOT, 'content')).sort()) {
    if (!file.endsWith('.json')) continue;
    const topic = file.slice(0, -'.json'.length);
    const items = JSON.parse(
      readFileSync(join(ROOT, 'content', file), 'utf8'),
    ) as ContentItem[];
    for (const item of items) map.set(`${topic}.${item.id}`, { topic, item });
  }
  return map;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  checkFfmpeg();
  const items = loadItems();
  const request = webRequester();

  if (args.sample) {
    const item = items.get(args.sample)?.item;
    if (!item) fail(`Öğe yok: ${args.sample}`);
    const dir = args.out
      ? resolve(args.out)
      : join(ROOT, 'scripts', 'audio', 'samples');
    const lang: Lang = args.lang === 'en' ? 'en' : 'tr';
    const dest = join(dir, `${item.id}-${lang}-${args.voice}.mp3`);
    toMp3(
      await synth(
        request,
        spokenText(item[lang], lang),
        args.voice,
        lang,
        args.languageCode,
      ),
      dest,
    );
    console.log(`${args.voice}: ${dest}`);
    return;
  }

  if (args.sfx) {
    const list = JSON.parse(
      readFileSync(join(ROOT, 'src', 'content', 'sfx-imitations.json'), 'utf8'),
    ) as Imitation[];
    const jobs = planImitations(ROOT, list, args, existsSync);
    console.log(
      `Model ${MODEL}, ses ${args.voice}, ${jobs.length} yansıma dosyası.`,
    );
    for (const [i, j] of jobs.entries()) {
      if (i > 0) await setTimeout(REQUEST_GAP_MS);
      const wav = await synth(
        request,
        j.text,
        args.voice,
        'tr',
        null,
        ONOMATOPOEIA_STYLE,
      );
      toMp3(wav, j.dest, 0.15);
      console.log(`yazıldı: ${j.dest}`);
    }
    return;
  }

  const jobs = planJobs(ROOT, [...items.values()], args, existsSync);
  if (!withinLimit(jobs.length))
    fail(`${jobs.length} çağrı, sınır ${MAX_CALLS}. Serkan onayı gerekir.`);
  console.log(`Model ${MODEL}, ses ${args.voice}, ${jobs.length} dosya.`);
  for (const [i, j] of jobs.entries()) {
    // Gemini TTS dakikada 10 istek kabul eder (Tier 1).
    if (i > 0) await setTimeout(REQUEST_GAP_MS);
    toMp3(
      await synth(
        request,
        spokenText(j.item[j.lang], j.lang),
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
