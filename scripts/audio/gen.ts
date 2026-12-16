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
  contentItems,
  extractAudioBase64,
  encodeArgs,
  gainDb,
  measureArgs,
  parseLoudness,
  trimArgs,
  LEARN_MAX_CALLS,
  LOOK_MAX_CALLS,
  MAX_CALLS,
  NAME_MAX_CALLS,
  ONOMATOPOEIA_STYLE,
  parseArgs,
  planImitations,
  planJobs,
  planLearn,
  planLook,
  planName,
  spokenText,
  withinLearnLimit,
  withinLimit,
} from './lib.ts';
import type { Imitation, Lang, LearnLevelLike } from './lib.ts';
import { createRequester, redact } from './request.ts';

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

function webRequester(limit?: number): ReturnType<typeof createRequester> {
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
      limit,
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
  secrets: readonly string[] = [],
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
    // API hata gövdesi istek metnini geri yazabilir (ad kişisel veri).
    fail(redact((e as Error).message, secrets));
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

function durationSec(file: string): number {
  const r = spawnSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file],
    { encoding: 'utf8' },
  );
  return Number(r.stdout.trim());
}

/** Anlatım satırları (F6-C): çocuğun adı metinden çıkarılmış olarak gider. */
async function generateLearn(
  args: ReturnType<typeof parseArgs>,
): Promise<void> {
  const topic = args.learn!;
  const file = join(ROOT, 'content', `learn-${topic}.json`);
  if (!existsSync(file)) fail(`İçerik yok: ${file}`);
  const { levels } = JSON.parse(readFileSync(file, 'utf8')) as {
    levels: LearnLevelLike[];
  };
  const level = levels.find((l) => l.age === args.age);
  if (!level) fail(`Seviye yok: ${topic} yaş ${args.age}`);
  let jobs;
  try {
    jobs = planLearn(ROOT, topic, level, args, existsSync);
  } catch (e) {
    fail((e as Error).message);
  }
  const dir = join(
    ROOT,
    'public/assets/audio',
    level.lang,
    'learn',
    topic,
    `age${level.age}`,
  );
  const existing = existsSync(dir)
    ? readdirSync(dir).filter((f) => f.endsWith('.mp3')).length
    : 0;
  if (!withinLearnLimit(existing, jobs.length))
    fail(
      `${existing} var + ${jobs.length} yeni çağrı, sınır ${LEARN_MAX_CALLS}. Serkan onayı gerekir.`,
    );
  const request = webRequester(LEARN_MAX_CALLS - existing);
  console.log(
    `Model ${MODEL}, ses ${args.voice}, ${jobs.length} anlatım dosyası (var olan ${existing}).`,
  );
  const over: string[] = [];
  const report: string[] = [];
  for (const [i, j] of jobs.entries()) {
    if (i > 0) await setTimeout(REQUEST_GAP_MS);
    toMp3(
      await synth(
        request,
        j.text,
        args.voice,
        level.lang,
        args.languageCode,
        j.style,
      ),
      j.dest,
    );
    const sec = durationSec(j.dest);
    report.push(`${j.id} ${sec.toFixed(1)} sn`);
    if (sec > j.maxSeconds) over.push(`${j.id} ${sec.toFixed(1)} sn`);
    console.log(`yazıldı: ${j.dest} (${sec.toFixed(1)} sn)`);
  }
  console.log(`Çağrı: ${request.calls()}, dosya: ${jobs.length}.`);
  if (over.length)
    console.warn(`UYARI: süre sınırını aşan satırlar: ${over.join(', ')}`);
}

/** "Bak!" / "Look!" (D-041): ad Gemini'ye gitmez. */
async function generateLook(args: ReturnType<typeof parseArgs>): Promise<void> {
  const request = webRequester(LOOK_MAX_CALLS);
  for (const [i, j] of planLook(ROOT, args, existsSync).entries()) {
    if (i > 0) await setTimeout(REQUEST_GAP_MS);
    toMp3(
      await synth(
        request,
        j.text,
        args.voice,
        j.lang,
        args.languageCode,
        j.style,
      ),
      j.dest,
    );
    console.log(`yazıldı: ${j.dest} (${durationSec(j.dest).toFixed(1)} sn)`);
  }
  console.log(`Çağrı: ${request.calls()}.`);
}

/** Çocuğun ad sesi (F6-E): ad ne loga ne dosya adına girer. */
async function generateName(args: ReturnType<typeof parseArgs>): Promise<void> {
  const name = process.env['CHILD_NAME']?.trim() ?? '';
  let job;
  try {
    job = planName(ROOT, { CHILD_NAME: name }, args, existsSync);
  } catch (e) {
    fail((e as Error).message);
  }
  if (!job) {
    console.log(
      '.private/learn-name.mp3 zaten var (yeniden üretmek için --force).',
    );
    return;
  }
  const request = webRequester(NAME_MAX_CALLS);
  const wav = await synth(
    request,
    job.text,
    args.voice,
    'tr',
    args.languageCode,
    job.style,
    [job.text, name],
  );
  toMp3(wav, job.dest);
  console.log(
    `yazıldı: ${job.dest} (${durationSec(job.dest).toFixed(1)} sn), çağrı: ${request.calls()}.`,
  );
  console.log(
    'Cihazda içe aktarın: Ebeveyn ekranı > Çocuğun adı > Ses dosyası seç.',
  );
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  checkFfmpeg();
  if (args.name) return generateName(args);
  if (args.learn) return generateLearn(args);
  if (args.look) return generateLook(args);
  const dir = join(ROOT, 'content');
  const items = contentItems(readdirSync(dir), (file) =>
    readFileSync(join(dir, file), 'utf8'),
  );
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
