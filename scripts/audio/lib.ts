// Ses üretim betiğinin saf parçaları (ağ ve dosya erişimi yok). Yalnız scripts/ kullanır.

export const MODEL = 'gemini-3.8-flash-tts';
export const ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/interactions';

/** Konuşma talimatı sesin içine okunmaz: speech_metadata.style alanında gider (D-019, D-020). */
export const STYLES = {
  tr: 'Ana dili Türkçe olan, İstanbul Türkçesi konuşan sıcak bir anne sesi; tek kelime, yavaş ve net',
  en: "A warm mother's voice, a native American English speaker; a single word, slow and clear",
} as const;

/** Doğal sesi bulunamayan öğe için anne sesiyle yansıma (D-026). */
export const ONOMATOPOEIA_STYLE =
  'Küçük çocuğuna hayvan ve araç sesi taklidi yapan sıcak bir Türk anne; yumuşak ve sakin, bağırmadan, kısa';

export const LANGUAGE_CODES = { tr: 'tr-TR', en: 'en-US' } as const;

export type Lang = 'tr' | 'en';

export interface ContentItem {
  id: string;
  tr: string;
  en: string;
}

/** "inek" -> "İnek" (Türkçe büyük harf kuralıyla). */
export function spokenText(word: string, lang: Lang): string {
  const first = word
    .charAt(0)
    .toLocaleUpperCase(lang === 'tr' ? 'tr-TR' : 'en-US');
  return first + word.slice(1);
}

/** public/assets/audio/<lang>/<topic>/<id>.mp3 */
export function outputPath(
  root: string,
  lang: Lang,
  topic: string,
  id: string,
): string {
  return `${root}/public/assets/audio/${lang}/${topic}/${id}.mp3`;
}

export function shouldSkip(exists: boolean, force: boolean): boolean {
  return exists && !force;
}

export function buildRequest(
  text: string,
  voice: string,
  lang: Lang,
  opts: {
    model?: string;
    languageCode?: string;
    style?: string;
  } = {},
) {
  return {
    model: opts.model ?? MODEL,
    input: [
      {
        type: 'user_input',
        content: [
          {
            type: 'text',
            text,
            annotations: [
              { type: 'speech_metadata', style: opts.style ?? STYLES[lang] },
            ],
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [
        { voice, language: opts.languageCode ?? LANGUAGE_CODES[lang] },
      ],
    },
  };
}

/** Yanıttan base64 ses verisini bulur (şekil sürümler arası değişebilir). */
export function extractAudioBase64(body: unknown): string | null {
  if (!body || typeof body !== 'object') return null;
  const o = body as Record<string, unknown>;
  const direct = o['output_audio'];
  if (direct && typeof direct === 'object') {
    const d = (direct as Record<string, unknown>)['data'];
    if (typeof d === 'string' && d.length > 0) return d;
  }
  const isAudio =
    o['type'] === 'audio' ||
    (typeof o['mime_type'] === 'string' && o['mime_type'].startsWith('audio/'));
  if (isAudio && typeof o['data'] === 'string') return o['data'];
  for (const v of Object.values(o)) {
    const found = extractAudioBase64(v);
    if (found) return found;
  }
  return null;
}

/** Onaylanan üretim sınırı (D-026). */
export const MAX_CALLS = 120;

export function withinLimit(calls: number): boolean {
  return calls <= MAX_CALLS;
}

export interface Job {
  lang: Lang;
  topic: string;
  item: ContentItem;
  dest: string;
}

/** Üretilecek dosyalar: dil dil, var olanlar atlanır. */
export function planJobs(
  root: string,
  items: readonly { topic: string; item: ContentItem }[],
  opts: { lang: Lang | 'all'; only: string | null; force: boolean },
  exists: (path: string) => boolean,
): Job[] {
  const langs: Lang[] = opts.lang === 'all' ? ['tr', 'en'] : [opts.lang];
  return langs.flatMap((lang) =>
    items
      .filter((e) => !opts.only || opts.only === `${e.topic}.${e.item.id}`)
      .map(({ topic, item }) => ({
        lang,
        topic,
        item,
        dest: outputPath(root, lang, topic, item.id),
      }))
      .filter((j) => !shouldSkip(exists(j.dest), opts.force)),
  );
}

export interface Imitation {
  /** konu.id */
  key: string;
  text: string;
}

/** Üretilecek yansımalar: public/assets/sfx/<topic>/<id>.mp3, var olanlar atlanır. */
export function planImitations(
  root: string,
  list: readonly Imitation[],
  opts: { only: string | null; force: boolean },
  exists: (path: string) => boolean,
): { text: string; dest: string }[] {
  return list
    .filter((e) => !opts.only || opts.only === e.key)
    .map((e) => ({
      text: e.text,
      dest: `${root}/public/assets/sfx/${e.key.replace('.', '/')}.mp3`,
    }))
    .filter((j) => !shouldSkip(exists(j.dest), opts.force));
}

/** Loudness hedefi ve tepe sınırı (D-015). */
const TARGET_LUFS = -20;
/** -4 dBFS: -3 dBTP sınırının altında pay (MP3 kodlama tepeyi yükseltebilir). */
const PEAK_LIMIT = 0.631;

const FFMPEG_BASE = ['-hide_banner', '-nostats'];

/**
 * WAV -> kırpılmış mono WAV: baş/son sessizlik kırpılır, 10 ms fade-in.
 * `fadeOut` > 0 ise sona o süre (sn) fade-out (D-022).
 */
export function trimArgs(input: string, output: string, fadeOut = 0): string[] {
  const trim =
    'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02';
  const end = fadeOut > 0 ? [`afade=t=in:d=${fadeOut}`] : [];
  const filter = [
    trim,
    'areverse',
    trim,
    ...end,
    'areverse',
    'afade=t=in:d=0.01',
  ];
  return [
    ...FFMPEG_BASE,
    '-y',
    '-i',
    input,
    '-af',
    filter.join(','),
    '-ac',
    '1',
    output,
  ];
}

/**
 * Loudness ölçümü. 400 ms'den kısa ses ölçülemediği için dosya döngüyle
 * 6 sn'ye uzatılır (loudnorm bu dosyalarda hedefi tutturamıyordu).
 */
export function measureArgs(input: string): string[] {
  return [
    ...FFMPEG_BASE,
    '-i',
    input,
    '-af',
    'aloop=loop=-1:size=2000000,atrim=duration=6,ebur128=peak=true',
    '-f',
    'null',
    '-',
  ];
}

export interface Loudness {
  lufs: number;
  peakDb: number;
}

/** ffmpeg ebur128 özetinden (stderr) toplam loudness ve gerçek tepe. */
export function parseLoudness(stderr: string): Loudness {
  const summary = stderr.slice(stderr.lastIndexOf('Summary:'));
  const lufs = /I:\s+(-?[\d.]+) LUFS/.exec(summary)?.[1];
  const peakDb = /Peak:\s+(-?[\d.]+) dBFS/.exec(summary)?.[1];
  if (lufs === undefined || peakDb === undefined)
    throw new Error('Loudness ölçülemedi.');
  return { lufs: Number(lufs), peakDb: Number(peakDb) };
}

/** Hedefe götüren sabit kazanç; tepeyi kodlamadaki sınırlayıcı tutar. */
export function gainDb({ lufs }: Loudness): number {
  return TARGET_LUFS - lufs;
}

/** Kazanç uygulanmış MP3 mono (D-015). */
export function encodeArgs(
  input: string,
  output: string,
  gain: number,
): string[] {
  return [
    ...FFMPEG_BASE,
    '-y',
    '-i',
    input,
    '-af',
    `volume=${gain.toFixed(2)}dB,alimiter=limit=${PEAK_LIMIT}:level=false`,
    '-ac',
    '1',
    '-ar',
    '44100',
    '-b:a',
    '64k',
    output,
  ];
}

export interface Args {
  force: boolean;
  only: string | null;
  voice: string;
  sample: string | null;
  out: string | null;
  languageCode: string | null;
  lang: Lang | 'all';
  /** kelime yerine src/content/sfx-imitations.json yansımaları */
  sfx: boolean;
  /** kelime yerine content/learn-<konu>.json anlatım satırları (F6-C) */
  learn: string | null;
  /** anlatım: yalnız ortak satırlar + bu alt konu (ilk parti) */
  subtopic: string | null;
  age: number;
  /** 3 yaş harf satırlarının okunuşu (D-053) */
  letterAs: LetterAs;
  /** çocuğun adı (F6-E): CHILD_NAME ortamdan, çıktı .private/ altına */
  name: boolean;
  /** yalnız "Bak!" / "Look!" (D-041) */
  look: boolean;
  /** hazır ad paketi (F7-B): content/names-tr.json */
  names: boolean;
  /** hareket adımı satırları (F8-D): content/learn-moves.json */
  moves: boolean;
  /** kendi adının harfi satırları (F8-E): content/learn-name.json */
  ownName: boolean;
  /** ad harfi bölümleri (F8-F): content/learn-own-letters.json */
  ownLetters: boolean;
}

export const DEFAULT_VOICE = 'Vindemiatrix';

export function parseArgs(argv: readonly string[]): Args {
  const a: Args = {
    force: false,
    only: null,
    voice: DEFAULT_VOICE,
    sample: null,
    out: null,
    languageCode: null,
    lang: 'all',
    sfx: false,
    learn: null,
    subtopic: null,
    age: 2,
    letterAs: 'name',
    name: false,
    look: false,
    names: false,
    moves: false,
    ownName: false,
    ownLetters: false,
  };
  const val = (i: number, flag: string): string => {
    const v = argv[i + 1];
    if (!v || v.startsWith('--')) throw new Error(`${flag} bir değer ister`);
    return v;
  };
  for (let i = 0; i < argv.length; i++) {
    const f = argv[i];
    if (f === '--force') a.force = true;
    else if (f === '--sfx') a.sfx = true;
    else if (f === '--look') a.look = true;
    else if (f === '--names') a.names = true;
    else if (f === '--moves') a.moves = true;
    else if (f === '--own-name') a.ownName = true;
    else if (f === '--own-letters') a.ownLetters = true;
    else if (f === '--name') {
      // Değer mesaja yazılmaz: ad loglara girmesin.
      const v = argv[i + 1];
      if (v && !v.startsWith('--'))
        throw new Error(
          '--name değer almaz; ad yerel ortam dosyasındaki CHILD_NAME’den okunur',
        );
      a.name = true;
    } else if (f === '--learn') a.learn = val(i++, f);
    else if (f === '--subtopic') a.subtopic = val(i++, f);
    else if (f === '--age') {
      const n = Number(val(i++, f));
      if (!Number.isInteger(n) || n < 1)
        throw new Error('--age tam sayı olmalı');
      a.age = n;
    } else if (f === '--letter-as') {
      const v = val(i++, f);
      if (v !== 'sound' && v !== 'name')
        throw new Error('--letter-as sound|name olmalı');
      a.letterAs = v;
    } else if (f === '--only') a.only = val(i++, f);
    else if (f === '--voice') a.voice = val(i++, f);
    else if (f === '--sample') a.sample = val(i++, f);
    else if (f === '--out') a.out = val(i++, f);
    else if (f === '--language-code') a.languageCode = val(i++, f);
    else if (f === '--lang') {
      const v = val(i++, f);
      if (v !== 'tr' && v !== 'en' && v !== 'all')
        throw new Error('--lang tr|en|all olmalı');
      a.lang = v;
    } else throw new Error(`Bilinmeyen seçenek: ${f}`);
  }
  return a;
}

// --- Anlatım satırları (F6-C, D-032, D-036, D-038) ---

/** Anlatım cümleleri için ton (D-038: onaylanan sarı örneği). */
export const LEARN_STYLE =
  'Ana dili Türkçe olan, İstanbul Türkçesi konuşan, 2 yaşındaki çocuğuyla konuşan sıcak bir anne; yavaş, sakin ve net, cümleler arasında kısa duraksamalarla, bağırmadan';
export const LEARN_QUESTION_STYLE = `${LEARN_STYLE}; bu bir soru: sonunda yumuşak, meraklı bir soru tonu`;

/** Anlatım üretiminin çağrı sınırı: iki anahtar toplamı (D-038). */
export const LEARN_MAX_CALLS = 160;
/** Tek komutun toplam çağrı sınırı (D-045: F7-D 240, konular arası). */
export const LEARN_RUN_MAX_CALLS = 240;
/** Süre sınırları, sn (D-039): cümle 6, özet 10,5. */
export const LEARN_MAX_SECONDS = 6;
export const LEARN_RECAP_MAX_SECONDS = 10.5;

/** İçerik tiplerinin üretim için gereken kısmı (src/content/learn.ts ile uyumlu). */
interface LearnTextLike {
  id: string;
  text: string;
  /** Başka konunun hazır sesi: üretilmez (D-059) */
  from?: string;
}
export interface LearnLevelLike {
  age: number;
  lang: Lang;
  intro: LearnTextLike;
  /** Harfler konusu (F8-C): satırlar harf okunuşuyla üretilir */
  letters?: boolean;
  instructionShapes?: LearnTextLike;
  instructionKeys?: LearnTextLike;
  instructionTriangle?: LearnTextLike;
  instructionHalves?: LearnTextLike;
  instructionLetterTouch?: LearnTextLike;
  noAnswer: LearnTextLike;
  outro: LearnTextLike;
  subtopics: readonly {
    id: string;
    steps: readonly (LearnTextLike & {
      kind: string;
      yes?: LearnTextLike;
      no?: LearnTextLike;
    })[];
  }[];
}

/**
 * Gemini'ye giden metin (D-036): satır başındaki "{ad}, " çıkarılır, kalan
 * büyük harfle başlar. Başka yer tutucu ("{", "}") kalırsa reddedilir.
 */
export function learnSpokenText(text: string): string {
  const bare = text.replace(/^\{ad\},\s*/, '');
  if (/[{}]/.test(bare))
    throw new Error(`Yer tutucu kaldı, Gemini'ye gönderilmez: ${text}`);
  return spokenText(bare.trim(), 'tr');
}

/** public/assets/audio/<lang>/learn/<topic>/age<age>/<lineId>.mp3 (D-032) */
export function learnOutputPath(
  root: string,
  lang: Lang,
  topic: string,
  age: number,
  lineId: string,
): string {
  return `${root}/public/assets/audio/${lang}/learn/${topic}/age${age}/${lineId}.mp3`;
}

export interface LearnJob {
  id: string;
  /** Gemini'ye gidecek, adsız metin */
  text: string;
  style: string;
  maxSeconds: number;
  dest: string;
}

/**
 * Seviyenin üretilecek satırları: önce ortak, sonra alt konu sırasıyla
 * (cevaplar dahil). Hazır sesli satırlar (`from`) listede yok. Harfler
 * konusunda alt konu seçilince ortak satırlar da gelmez: parti yalnız o harftir.
 */
export function learnLines(
  level: LearnLevelLike | LearnExtensionLike,
  subtopic: string | null,
): { id: string; text: string; recap: boolean }[] {
  const plain = (l: LearnTextLike) => ({
    id: l.id,
    text: l.text,
    recap: false,
  });
  if ('base' in level) {
    const ids = subtopic ? [subtopic] : Object.keys(level.questions);
    return [
      plain(level.instructionLetterTouch),
      ...ids.flatMap((id) => {
        const q = level.questions[id];
        if (!q) throw new Error(`Alt konu yok: ${id}`);
        return [plain(q), plain(q.yes)];
      }),
    ];
  }
  const subs = subtopic
    ? level.subtopics.filter((s) => s.id === subtopic)
    : level.subtopics;
  if (subtopic && subs.length === 0)
    throw new Error(`Alt konu yok: ${subtopic}`);
  const own = (l: LearnTextLike | undefined) =>
    l && !l.from ? [plain(l)] : [];
  const lines =
    level.letters && subtopic
      ? []
      : [
          level.intro,
          level.instructionShapes,
          level.instructionKeys,
          level.instructionTriangle,
          level.instructionHalves,
          level.instructionLetterTouch,
          level.noAnswer,
          level.outro,
        ].flatMap(own);
  for (const s of subs) {
    for (const step of s.steps) {
      lines.push(
        ...own(step).map((l) => ({ ...l, recap: step.kind === 'recap' })),
      );
      if (step.kind === 'question')
        lines.push(...own(step.yes), ...own(step.no));
    }
  }
  return lines;
}

/** Yalnız soruları değiştiren seviye (D-053): temel satırlar yeniden üretilmez. */
export interface LearnExtensionLike {
  age: number;
  lang: Lang;
  base: number;
  instructionLetterTouch: LearnTextLike;
  questions: Record<string, LearnTextLike & { yes: LearnTextLike }>;
}

/** Harfin okunuşu (D-053): kısa sesi ("k") ya da adı ("ke"). */
export type LetterAs = 'sound' | 'name';

/** Uygulamanın ses yolu sözleşmesi (D-058): kısa ses `<satır>-sound.mp3`. */
const SOUND_SUFFIX = '-sound';

const LETTER_NAMES: Record<string, string> = {
  B: 'be',
  C: 'ce',
  Ç: 'çe',
  D: 'de',
  F: 'fe',
  G: 'ge',
  Ğ: 'yumuşak ge',
  H: 'he',
  J: 'je',
  K: 'ke',
  L: 'le',
  M: 'me',
  N: 'ne',
  P: 'pe',
  R: 're',
  S: 'se',
  Ş: 'şe',
  T: 'te',
  V: 've',
  Y: 'ye',
  Z: 'ze',
};

/** Tek başına duran büyük ünsüz; ünlünün sesi ve adı aynıdır. */
const LONE_CONSONANT = /(?<!\p{L})[BCÇDFGĞHJKLMNPRSŞTVYZ](?![\p{L}'’])/gu;

/** İki okunuşun ayrı dosyası olan satır. */
const twoWays = (text: string) => text.match(LONE_CONSONANT) !== null;

/** Harf satırının Gemini'ye gidecek metni ve ton eki. */
export function sayLetters(
  text: string,
  as: LetterAs,
): { text: string; style: string } {
  const found = [...new Set(text.match(LONE_CONSONANT) ?? [])];
  const said = text.replace(LONE_CONSONANT, (letter, at: number) => {
    if (as === 'sound') return letter.toLocaleLowerCase('tr');
    const name = LETTER_NAMES[letter]!;
    return /(^|[.!?]\s+)$/.test(text.slice(0, at))
      ? spokenText(name, 'tr')
      : name;
  });
  const style =
    as === 'sound'
      ? found
          .map((l) => {
            const low = l.toLocaleLowerCase('tr');
            return `; tek başına yazılan "${low}" harfini adıyla değil, kısa sesiyle söyle`;
          })
          .join('')
      : '';
  return { text: said, style };
}

/** Renk konusundaki ortak satırlarla aynı metinli satırlar kopyalanır (F7-D). */
export interface LearnRef {
  topic: string;
  level: LearnLevelLike | LearnExtensionLike;
}

export interface LearnCopy {
  id: string;
  src: string;
  dest: string;
}

export interface LearnOpts {
  only: string | null;
  force: boolean;
  subtopic: string | null;
  /** karşılaştırma konusu (renkler); yoksa kopyalama yok */
  ref?: LearnRef | null;
  /** harf satırlarının okunuşu; yoksa `name` */
  letterAs?: LetterAs;
}

/** Ortak satırlar (yönerge, "Hadi devam edelim.", "Bugünlük bu kadar."): id ve metin birebir aynıysa. */
function sharedLines(
  level: LearnLevelLike | LearnExtensionLike,
): LearnTextLike[] {
  if ('base' in level) return [level.instructionLetterTouch];
  return [
    level.instructionShapes,
    level.instructionKeys,
    level.instructionTriangle,
    level.instructionHalves,
    level.noAnswer,
    level.outro,
  ].flatMap((l) => (l && !l.from ? [l] : []));
}

function copySources(
  root: string,
  topic: string,
  level: LearnLevelLike | LearnExtensionLike,
  opts: LearnOpts,
  exists: (path: string) => boolean,
): Map<string, string> {
  const out = new Map<string, string>();
  const ref = opts.ref;
  if (!ref || ref.topic === topic || ref.level.lang !== level.lang) return out;
  const theirs = new Map(sharedLines(ref.level).map((l) => [l.id, l.text]));
  for (const l of sharedLines(level)) {
    if (theirs.get(l.id) !== l.text) continue;
    const src = learnOutputPath(
      root,
      ref.level.lang,
      ref.topic,
      ref.level.age,
      l.id,
    );
    if (exists(src)) out.set(l.id, src);
  }
  return out;
}

/** Satırlarında harf söylenen seviye: 3 yaşın soruları ve Harfler konusu. */
function saysLetters(level: LearnLevelLike | LearnExtensionLike): boolean {
  return 'base' in level || level.letters === true;
}

/** Harf satırı mı: okunuşa göre yol. Ünlü tek dosyadır (D-068). */
function variantId(
  level: LearnLevelLike | LearnExtensionLike,
  line: LearnTextLike,
  letterAs: LetterAs,
): string {
  return saysLetters(level) && letterAs === 'sound' && twoWays(line.text)
    ? `${line.id}${SOUND_SUFFIX}`
    : line.id;
}

/** Çağrısız kopyalanacak ortak satırlar; var olan hedef atlanır (--force atlamaz). */
export function planLearnCopies(
  root: string,
  topic: string,
  level: LearnLevelLike | LearnExtensionLike,
  opts: LearnOpts,
  exists: (path: string) => boolean,
): LearnCopy[] {
  const copies: LearnCopy[] = [];
  for (const [id, src] of copySources(root, topic, level, opts, exists)) {
    if (opts.only && opts.only !== id) continue;
    if (opts.subtopic) continue;
    const dest = learnOutputPath(root, level.lang, topic, level.age, id);
    if (!shouldSkip(exists(dest), opts.force)) copies.push({ id, src, dest });
  }
  return copies;
}

/** Üretilecek anlatım dosyaları; var olanlar ve kopyalananlar atlanır (--force var olanı atlamaz). */
export function planLearn(
  root: string,
  topic: string,
  level: LearnLevelLike | LearnExtensionLike,
  opts: LearnOpts,
  exists: (path: string) => boolean,
): LearnJob[] {
  const copied = copySources(root, topic, level, opts, exists);
  const lines = learnLines(level, opts.subtopic).filter(
    (l) => !opts.only || opts.only === l.id,
  );
  if (opts.only && lines.length === 0)
    throw new Error(`Satır yok: ${opts.only}`);
  return lines
    .filter((l) => !copied.has(l.id))
    .map((l) => {
      const bare = learnSpokenText(l.text);
      const { text, style } = saysLetters(level)
        ? sayLetters(bare, opts.letterAs ?? 'name')
        : { text: bare, style: '' };
      return {
        id: l.id,
        text,
        style:
          (text.endsWith('?') ? LEARN_QUESTION_STYLE : LEARN_STYLE) + style,
        maxSeconds: l.recap ? LEARN_RECAP_MAX_SECONDS : LEARN_MAX_SECONDS,
        dest: learnOutputPath(
          root,
          level.lang,
          topic,
          level.age,
          variantId(level, l, opts.letterAs ?? 'name'),
        ),
      };
    })
    .filter((j) => !shouldSkip(exists(j.dest), opts.force));
}

/** İçerik tipinin üretim için gereken kısmı (content/learn-moves.json). */
export interface LearnMovesLike {
  lang: Lang;
  instructionUp: LearnTextLike;
  instructionDown: LearnTextLike;
  instructionTouch: LearnTextLike;
  instructionSpace: LearnTextLike;
  instructionCircle: LearnTextLike;
  topics: Record<
    string,
    Record<string, { request: LearnTextLike; done: LearnTextLike }>
  >;
}

/** F8-G çağrı sınırı (Serkan onayı): iki anahtar ve bütün koşular. */
export const MOVES_MAX_CALLS = 85;

export function remainingMoveCalls(used: number): number {
  return Math.max(0, MOVES_MAX_CALLS - used);
}

/**
 * public/assets/audio/<lang>/learn/moves/<lineId>.mp3; var olanlar atlanır.
 * Önce yönergeler, sonra içerikteki konu sırasıyla (taşıtlar başta).
 */
export function planMoves(
  root: string,
  content: LearnMovesLike,
  opts: { force: boolean },
  exists: (path: string) => boolean,
): LearnJob[] {
  return [
    content.instructionUp,
    content.instructionDown,
    content.instructionTouch,
    content.instructionSpace,
    content.instructionCircle,
    // Ad harfi hareketleri kendi bütçesinden: `planOwnLetters`
    ...Object.entries(content.topics).flatMap(([topic, subs]) =>
      topic === 'own-letters'
        ? []
        : Object.values(subs).flatMap((m) => [m.request, m.done]),
    ),
  ]
    .map((l) => ({
      id: l.id,
      text: learnSpokenText(l.text),
      style: LEARN_STYLE,
      maxSeconds: LEARN_MAX_SECONDS,
      dest: `${root}/public/assets/audio/${content.lang}/learn/moves/${l.id}.mp3`,
    }))
    .filter((j) => !shouldSkip(exists(j.dest), opts.force));
}

/** İçerik tipinin üretim için gereken kısmı (content/learn-name.json). */
export interface LearnNameLike {
  age: number;
  lang: Lang;
  instructionLetterTouch: LearnTextLike;
  yes: LearnTextLike;
  questions: readonly LearnTextLike[];
}

/** F8-E çağrı sınırı (Serkan onayı): iki anahtar ve bütün koşular. */
export const OWN_NAME_MAX_CALLS = 70;

/**
 * public/assets/audio/<lang>/learn/name/age<age>/: ünsüzlerin iki okunuşu,
 * ünlülerin tek dosyası (D-058, D-068). Dokunma yönergesi renk konusundan
 * çağrısız kopyalanır. Var olanlar atlanır. Çocuğun adı gitmez.
 */
export function planOwnName(
  root: string,
  content: LearnNameLike,
  opts: { force: boolean },
  exists: (path: string) => boolean,
): { jobs: LearnJob[]; copies: LearnCopy[] } {
  const { lang, age } = content;
  const path = (topic: string, id: string) =>
    learnOutputPath(root, lang, topic, age, id);
  const { id: touchId } = content.instructionLetterTouch;
  const copies: LearnCopy[] = [
    { id: touchId, src: path('colors', touchId), dest: path('name', touchId) },
  ];
  const jobs: LearnJob[] = [];
  const add = (line: LearnTextLike, as: LetterAs, id: string) => {
    const said = sayLetters(learnSpokenText(line.text), as);
    jobs.push({
      id,
      text: said.text,
      style:
        (said.text.endsWith('?') ? LEARN_QUESTION_STYLE : LEARN_STYLE) +
        said.style,
      maxSeconds: LEARN_MAX_SECONDS,
      dest: path('name', id),
    });
  };
  add(content.yes, 'name', content.yes.id);
  for (const q of content.questions) add(q, 'name', q.id);
  for (const q of content.questions) {
    if (twoWays(learnSpokenText(q.text))) {
      add(q, 'sound', `${q.id}${SOUND_SUFFIX}`);
    }
  }
  const wanted = (j: { dest: string }) =>
    !shouldSkip(exists(j.dest), opts.force);
  return { jobs: jobs.filter(wanted), copies: copies.filter(wanted) };
}

// --- Ad harfi bölümleri (F8-F) ---

/** F8-F..K çağrı sınırı (Serkan onayı): bölüm + hareket, bütün koşular. */
export const OWN_LETTERS_MAX_CALLS = 360;

export function remainingOwnLetterCalls(used: number): number {
  return Math.max(0, OWN_LETTERS_MAX_CALLS - used);
}

/** İçerik tipinin üretim için gereken kısmı (content/learn-own-letters.json). */
export interface OwnLettersLike {
  age: number;
  lang: Lang;
  sections: readonly {
    id: string;
    steps: readonly (LearnTextLike & { kind: string })[];
  }[];
}

/**
 * public/assets/audio/<lang>/learn/own-letters/age<age>/ ve yeni hareket
 * kayıtları (moves/). `subtopic`: virgülle harf id'leri; yoksa hepsi. Hazır
 * sesli satır (`from`) üretilmez, var olanlar atlanır. Çocuğun adı gitmez.
 */
export function planOwnLetters(
  root: string,
  content: OwnLettersLike,
  moves: LearnMovesLike,
  opts: { subtopic: string | null; force: boolean },
  exists: (path: string) => boolean,
): LearnJob[] {
  const { lang, age } = content;
  const ids = opts.subtopic?.split(',') ?? content.sections.map((s) => s.id);
  const jobs = ids.flatMap((sectionId) => {
    const section = content.sections.find((s) => s.id === sectionId);
    if (!section) throw new Error(`Harf yok: ${sectionId}`);
    const lines = section.steps
      .filter((step) => !step.from)
      .flatMap((step) => {
        const bare = learnSpokenText(step.text);
        const ways: LetterAs[] = twoWays(bare) ? ['name', 'sound'] : ['name'];
        return ways.map((as): LearnJob => {
          const said = sayLetters(bare, as);
          const id = as === 'sound' ? `${step.id}${SOUND_SUFFIX}` : step.id;
          return {
            id,
            text: said.text,
            style:
              (said.text.endsWith('?') ? LEARN_QUESTION_STYLE : LEARN_STYLE) +
              said.style,
            maxSeconds:
              step.kind === 'recap'
                ? LEARN_RECAP_MAX_SECONDS
                : LEARN_MAX_SECONDS,
            dest: learnOutputPath(root, lang, 'own-letters', age, id),
          };
        });
      });
    const move = moves.topics['own-letters']?.[sectionId];
    const moveJobs = (move ? [move.request, move.done] : []).map(
      (line): LearnJob => ({
        id: line.id,
        text: learnSpokenText(line.text),
        style: LEARN_STYLE,
        maxSeconds: LEARN_MAX_SECONDS,
        dest: `${root}/public/assets/audio/${moves.lang}/learn/moves/${line.id}.mp3`,
      }),
    );
    return [...lines, ...moveJobs];
  });
  return jobs.filter((j) => !shouldSkip(exists(j.dest), opts.force));
}

/** `--learn animals,vehicles,numbers`: konu döngüsü; alt konu yalnız tek konuyla. */
export function learnTopics(learn: string, subtopic: string | null): string[] {
  const topics = [
    ...new Set(
      learn
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    ),
  ];
  if (topics.length === 0) throw new Error('--learn bir konu ister');
  if (topics.length > 1 && subtopic)
    throw new Error('--subtopic yalnız tek konuyla kullanılır');
  return topics;
}

/** Önceden üretilmiş dosyalar da sayılır: sınır toplamdır (D-038). */
export function withinLearnLimit(existing: number, jobs: number): boolean {
  return existing + jobs <= LEARN_MAX_CALLS;
}

// --- Adla hitabın "Bak!" / "Look!" sesi (D-041) ---

export const LOOK_STYLE_EN =
  "A warm mother's voice, a native American English speaker, talking to her 2-year-old child; slow, calm and clear, not shouting";

/** İki dosya, iki çağrı (D-038 bütçesinden). */
export const LOOK_MAX_CALLS = 2;

/** public/assets/audio/<lang>/common/look.mp3; var olanlar atlanır. */
export function planLook(
  root: string,
  opts: { force: boolean },
  exists: (path: string) => boolean,
): { lang: Lang; text: string; style: string; dest: string }[] {
  return (
    [
      { lang: 'tr', text: 'Bak!', style: LEARN_STYLE },
      { lang: 'en', text: 'Look!', style: LOOK_STYLE_EN },
    ] as const
  )
    .map((l) => ({
      ...l,
      dest: `${root}/public/assets/audio/${l.lang}/common/look.mp3`,
    }))
    .filter((j) => !shouldSkip(exists(j.dest), opts.force));
}

// --- Çocuğun adı (F6-E, D-037): kişisel veri, repoya ve loga girmez ---

export const NAME_STYLE =
  'Ana dili Türkçe olan, İstanbul Türkçesi konuşan sıcak bir anne, 2 yaşındaki çocuğuna adıyla sesleniyor; yumuşak, sakin ve net, bağırmadan';

/** Bir ad üretimi için çağrı tavanı (yedek anahtara geçiş dahil). */
export const NAME_MAX_CALLS = 3;

/** .gitignore'daki .private/ altında; dosya adı adı içermez. */
export function nameOutputPath(root: string): string {
  return `${root}/.private/learn-name.mp3`;
}

export interface NameJob {
  text: string;
  style: string;
  dest: string;
}

/** Ad yalnız ortamdan gelir; yoksa çalışmaz. Dosya varsa null (--force üretir). */
export function planName(
  root: string,
  vars: { CHILD_NAME?: string },
  opts: { force: boolean },
  exists: (path: string) => boolean,
): NameJob | null {
  const name = vars.CHILD_NAME?.trim() ?? '';
  if (!name)
    throw new Error('CHILD_NAME boş. Yerel ortam dosyasında tanımlayın.');
  if (name.length > 40 || /[\n\r{}]/.test(name))
    throw new Error('CHILD_NAME tek satır, en çok 40 karakter olmalı.');
  const dest = nameOutputPath(root);
  if (shouldSkip(exists(dest), opts.force)) return null;
  return { text: spokenText(name, 'tr'), style: NAME_STYLE, dest };
}

/** content/ dosyalarından kelime öğeleri, `konu.id` anahtarıyla. */
export function contentItems(
  files: readonly string[],
  read: (file: string) => string,
): Map<string, { topic: string; item: ContentItem }> {
  const map = new Map<string, { topic: string; item: ContentItem }>();
  for (const file of [...files].sort()) {
    // learn-<konu>.json anlatım (F6-A), names-*.json ad paketi (F7-B): öğe listesi değil.
    if (!file.endsWith('.json') || /^(learn|names)-/.test(file)) continue;
    const topic = file.slice(0, -'.json'.length);
    const items = JSON.parse(read(file)) as ContentItem[];
    for (const item of items) map.set(`${topic}.${item.id}`, { topic, item });
  }
  return map;
}
