// Kelime sesi üretimi: Gemini TTS (düz REST) + yerel ffmpeg. Çalıştırma: pnpm gen:audio
// Anahtar yalnız burada, Node'un env-file seçeneğiyle ortamdan okunur; src/ bu dosyayı import edemez.
import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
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
  LEARN_RUN_MAX_CALLS,
  LOOK_MAX_CALLS,
  MAX_CALLS,
  OWN_NAME_MAX_CALLS,
  NAME_MAX_CALLS,
  ONOMATOPOEIA_STYLE,
  learnTopics,
  parseArgs,
  planImitations,
  planJobs,
  planLearn,
  planLearnCopies,
  planLook,
  planMoves,
  remainingMoveCalls,
  planName,
  planOwnLetters,
  planOwnName,
  remainingOwnLetterCalls,
  spokenText,
  withinLearnLimit,
  withinLimit,
} from './lib.ts';
import {
  NAME_INDEX_FILE,
  NAME_PACK_FILE,
  NAME_PACK_MAX_BYTES,
  NAME_PACK_MAX_CLIP_BYTES,
  NAME_PACK_MAX_SECONDS,
  NAME_PACK_STYLE,
  NAME_CACHE_DIR,
  buildPack,
  listNames,
  nameCachePath,
  planNamePack,
  remainingNameCalls,
} from './names.ts';
import type { NameList } from './names.ts';
import type {
  Imitation,
  Lang,
  LearnExtensionLike,
  LearnLevelLike,
  LearnMovesLike,
  LearnNameLike,
  LearnRef,
  OwnLettersLike,
} from './lib.ts';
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

function webRequester(
  limit?: number,
  onSend?: () => void,
): ReturnType<typeof createRequester> {
  try {
    return createRequester(
      [process.env['GEMINI_API_KEY'], process.env['GEMINI_API_KEY_FALLBACK']],
      (key, body) => {
        onSend?.();
        return fetch(ENDPOINT, {
          method: 'POST',
          headers: {
            'x-goog-api-key': key,
            'Content-Type': 'application/json',
          },
          body,
        });
      },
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

function readLearnLevel(
  topic: string,
  age: number,
): LearnLevelLike | LearnExtensionLike {
  const file = join(ROOT, 'content', `learn-${topic}.json`);
  if (!existsSync(file)) fail(`İçerik yok: ${file}`);
  const { levels } = JSON.parse(readFileSync(file, 'utf8')) as {
    levels: (LearnLevelLike | LearnExtensionLike)[];
  };
  const level = levels.find((l) => l.age === age);
  if (!level) fail(`Seviye yok: ${topic} yaş ${age}`);
  return level;
}

/** Anlatım satırları (F6-C, F7-D): konu döngüsü; çocuğun adı metinden çıkarılmış olarak gider. */
async function generateLearn(
  args: ReturnType<typeof parseArgs>,
): Promise<void> {
  let topics: string[];
  try {
    topics = learnTopics(args.learn!, args.subtopic);
  } catch (e) {
    fail((e as Error).message);
  }
  // Ortak satırlar renk dosyasından kopyalanır (metin eşitse); çağrı sayılmaz.
  const ref: LearnRef = {
    topic: 'colors',
    level: readLearnLevel('colors', args.age),
  };
  const request = webRequester(LEARN_RUN_MAX_CALLS);
  let files = 0;
  for (const topic of topics) {
    const level = readLearnLevel(topic, args.age);
    const opts = { ...args, ref };
    let jobs;
    let copies;
    try {
      jobs = planLearn(ROOT, topic, level, opts, existsSync);
      copies = planLearnCopies(ROOT, topic, level, opts, existsSync);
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
    if (!withinLearnLimit(existing, jobs.length + copies.length))
      fail(
        `${topic}: ${existing} var + ${jobs.length + copies.length} yeni dosya, sınır ${LEARN_MAX_CALLS}. Serkan onayı gerekir.`,
      );
    for (const c of copies) {
      mkdirSync(dirname(c.dest), { recursive: true });
      copyFileSync(c.src, c.dest);
      console.log(`kopyalandı: ${c.dest}`);
    }
    console.log(
      `${topic}: model ${MODEL}, ses ${args.voice}, ${jobs.length} üretim, ${copies.length} kopya (var olan ${existing}).`,
    );
    const over: string[] = [];
    for (const [i, j] of jobs.entries()) {
      if (files++ > 0 || i > 0) await setTimeout(REQUEST_GAP_MS);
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
      if (sec > j.maxSeconds) over.push(`${j.id} ${sec.toFixed(1)} sn`);
      console.log(`yazıldı: ${j.dest} (${sec.toFixed(1)} sn)`);
    }
    if (over.length)
      console.warn(
        `UYARI: ${topic} süre sınırını aşan satırlar: ${over.join(', ')}`,
      );
  }
  console.log(`Çağrı (toplam): ${request.calls()}.`);
}

/** Hareket adımı satırları (F8-D, F8-G): yaştan bağımsız. */
async function generateMoves(
  args: ReturnType<typeof parseArgs>,
): Promise<void> {
  const content = JSON.parse(
    readFileSync(join(ROOT, 'content', 'learn-moves.json'), 'utf8'),
  ) as LearnMovesLike;
  const jobs = planMoves(ROOT, content, args, existsSync);
  // Sınır koşular arasında toplamdır: her istek gönderilmeden önce sayılır.
  const counter = join(ROOT, '.private', 'moves-calls.txt');
  let used = existsSync(counter) ? Number(readFileSync(counter, 'utf8')) : 0;
  mkdirSync(dirname(counter), { recursive: true });
  const request = webRequester(remainingMoveCalls(used), () =>
    writeFileSync(counter, String(++used)),
  );
  console.log(
    `Model ${MODEL}, ses ${args.voice}, ${jobs.length} dosya, harcanan çağrı ${used}.`,
  );
  for (const [i, j] of jobs.entries()) {
    if (i > 0) await setTimeout(REQUEST_GAP_MS);
    toMp3(
      await synth(
        request,
        j.text,
        args.voice,
        content.lang,
        args.languageCode,
        j.style,
      ),
      j.dest,
    );
    const sec = durationSec(j.dest);
    if (sec > j.maxSeconds)
      console.warn(`UYARI: ${j.id} süre sınırını aşıyor.`);
    console.log(`yazıldı: ${j.dest} (${sec.toFixed(1)} sn)`);
  }
  console.log(`Çağrı: ${request.calls()} (toplam ${used}).`);
}

/** Kendi adının harfi satırları (F8-E): ad yok, bütün harfler. */
async function generateOwnName(
  args: ReturnType<typeof parseArgs>,
): Promise<void> {
  const content = JSON.parse(
    readFileSync(join(ROOT, 'content', 'learn-name.json'), 'utf8'),
  ) as LearnNameLike;
  const { jobs, copies } = planOwnName(ROOT, content, args, existsSync);
  const dir = join(
    ROOT,
    'public/assets/audio',
    content.lang,
    'learn/name',
    `age${content.age}`,
  );
  // Sınır koşular arasında toplamdır: var olan dosyalar harcanmış sayılır.
  const existing = existsSync(dir)
    ? readdirSync(dir).filter((f) => f.endsWith('.mp3')).length
    : 0;
  const request = webRequester(Math.max(0, OWN_NAME_MAX_CALLS - existing));
  mkdirSync(dir, { recursive: true });
  console.log(
    `Model ${MODEL}, ses ${args.voice}, ${jobs.length} üretim, ${copies.length} kopya.`,
  );
  for (const [i, j] of jobs.entries()) {
    if (i > 0) await setTimeout(REQUEST_GAP_MS);
    toMp3(
      await synth(
        request,
        j.text,
        args.voice,
        content.lang,
        args.languageCode,
        j.style,
      ),
      j.dest,
    );
    const sec = durationSec(j.dest);
    if (sec > j.maxSeconds)
      console.warn(`UYARI: ${j.id} süre sınırını aşıyor.`);
    console.log(`yazıldı: ${j.dest} (${sec.toFixed(1)} sn)`);
  }
  // Ünlü kopyaları kaynaklarından sonra gelir.
  for (const c of copies) {
    copyFileSync(c.src, c.dest);
    console.log(`kopyalandı: ${c.dest}`);
  }
  console.log(`Çağrı: ${request.calls()}.`);
}

/** Ad harfi bölümleri ve hareketleri (F8-F). */
async function generateOwnLetters(
  args: ReturnType<typeof parseArgs>,
): Promise<void> {
  const read = (file: string): unknown =>
    JSON.parse(readFileSync(join(ROOT, 'content', file), 'utf8'));
  const content = read('learn-own-letters.json') as OwnLettersLike;
  const moves = read('learn-moves.json') as LearnMovesLike;
  let jobs;
  try {
    jobs = planOwnLetters(ROOT, content, moves, args, existsSync);
  } catch (e) {
    fail((e as Error).message);
  }
  // Sınır koşular arasında toplamdır: her istek gönderilmeden önce sayılır.
  const counter = join(ROOT, '.private', 'own-letters-calls.txt');
  let used = existsSync(counter) ? Number(readFileSync(counter, 'utf8')) : 0;
  mkdirSync(dirname(counter), { recursive: true });
  const request = webRequester(remainingOwnLetterCalls(used), () =>
    writeFileSync(counter, String(++used)),
  );
  console.log(
    `Model ${MODEL}, ses ${args.voice}, ${jobs.length} dosya, harcanan çağrı ${used}.`,
  );
  const over: string[] = [];
  for (const [i, j] of jobs.entries()) {
    if (i > 0) await setTimeout(REQUEST_GAP_MS);
    toMp3(
      await synth(
        request,
        j.text,
        args.voice,
        content.lang,
        args.languageCode,
        j.style,
      ),
      j.dest,
    );
    const sec = durationSec(j.dest);
    const size = readFileSync(j.dest).length;
    const maxKb = j.maxSeconds > 6 ? 90 : 60;
    if (sec > j.maxSeconds || size > maxKb * 1024)
      over.push(`${j.id} ${sec.toFixed(1)} sn ${Math.ceil(size / 1024)} KB`);
    console.log(`yazıldı: ${j.dest} (${sec.toFixed(1)} sn)`);
  }
  if (over.length)
    console.warn(`UYARI: süre ya da boyut sınırını aşan: ${over.join(', ')}`);
  console.log(`Çağrı: ${request.calls()} (toplam ${used}).`);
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

/** Hazır ad paketi (F7-B): klipler önbelleğe, hepsi tamamsa paket ve dizin yazılır. */
async function generateNames(
  args: ReturnType<typeof parseArgs>,
): Promise<void> {
  const list = JSON.parse(
    readFileSync(join(ROOT, 'content', 'names-tr.json'), 'utf8'),
  ) as NameList;
  const jobs = planNamePack(ROOT, list, args, existsSync);
  // Bütçe koşular arasında toplamdır: her istek gönderilmeden önce sayılır.
  const counter = join(ROOT, NAME_CACHE_DIR, 'calls.txt');
  let used = existsSync(counter) ? Number(readFileSync(counter, 'utf8')) : 0;
  console.log(
    `Model ${MODEL}, ses ${args.voice}, ${jobs.length} ad, harcanan çağrı ${used}.`,
  );
  if (jobs.length > 0) {
    mkdirSync(join(ROOT, NAME_CACHE_DIR), { recursive: true });
    const request = webRequester(remainingNameCalls(used), () =>
      writeFileSync(counter, String(++used)),
    );
    for (const [i, j] of jobs.entries()) {
      if (i > 0) await setTimeout(REQUEST_GAP_MS);
      toMp3(
        await synth(
          request,
          j.text,
          args.voice,
          'tr',
          args.languageCode,
          NAME_PACK_STYLE,
        ),
        j.dest,
      );
      console.log(`yazıldı: ${j.id} (${durationSec(j.dest).toFixed(2)} sn)`);
    }
  }
  const names = listNames(list);
  const missing = names.filter((n) => !existsSync(nameCachePath(ROOT, n.id)));
  if (missing.length > 0) {
    console.log(`Paket yazılmadı: ${missing.length} ad eksik.`);
    return;
  }
  const over = names.filter((n) => {
    const file = nameCachePath(ROOT, n.id);
    return (
      durationSec(file) > NAME_PACK_MAX_SECONDS ||
      readFileSync(file).length > NAME_PACK_MAX_CLIP_BYTES
    );
  });
  if (over.length > 0)
    console.warn(
      `UYARI: süre ya da boyut sınırını aşan: ${over.map((n) => n.id).join(' ')}`,
    );
  const { bytes, index } = buildPack(list, (id) =>
    readFileSync(nameCachePath(ROOT, id)),
  );
  const pack = join(ROOT, 'public', NAME_PACK_FILE);
  mkdirSync(dirname(pack), { recursive: true });
  writeFileSync(pack, bytes);
  writeFileSync(join(ROOT, NAME_INDEX_FILE), `${JSON.stringify(index)}\n`);
  console.log(
    `paket: ${bytes.length} bayt (sınır ${NAME_PACK_MAX_BYTES}), çağrı toplam ${used}.`,
  );
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  checkFfmpeg();
  if (args.name) return generateName(args);
  if (args.names) return generateNames(args);
  if (args.learn) return generateLearn(args);
  if (args.look) return generateLook(args);
  if (args.moves) return generateMoves(args);
  if (args.ownName) return generateOwnName(args);
  if (args.ownLetters) return generateOwnLetters(args);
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
