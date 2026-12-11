// Ses üretim betiğinin saf parçaları (ağ ve dosya erişimi yok). Yalnız scripts/ kullanır.

export const MODEL = 'gemini-3.8-flash-tts';
export const ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/interactions';

/** Konuşma talimatı sesin içine okunmaz: speech_metadata.style alanında gider (D-019, D-020). */
const STYLE_BASE =
  'a single word, spoken slowly, warmly and gently, as to a two-year-old child';

export const STYLES = {
  tr: `${STYLE_BASE}, pronounced as a native Turkish speaker would, with authentic Turkish pronunciation and no English accent`,
  en: STYLE_BASE,
} as const;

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
  opts: { model?: string; languageCode?: string } = {},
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
            annotations: [{ type: 'speech_metadata', style: STYLES[lang] }],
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

/** WAV -> MP3 mono: baş/son sessizlik kırpılır, 10 ms fade-in, loudness normalize (D-015). */
export function ffmpegArgs(input: string, output: string): string[] {
  const trim =
    'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02';
  const filter = [
    trim,
    'areverse',
    trim,
    'areverse',
    'afade=t=in:d=0.01',
    'loudnorm=I=-20:TP=-3:LRA=7',
  ].join(',');
  return [
    '-y',
    '-loglevel',
    'error',
    '-i',
    input,
    '-af',
    filter,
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
  };
  const val = (i: number, flag: string): string => {
    const v = argv[i + 1];
    if (!v || v.startsWith('--')) throw new Error(`${flag} bir değer ister`);
    return v;
  };
  for (let i = 0; i < argv.length; i++) {
    const f = argv[i];
    if (f === '--force') a.force = true;
    else if (f === '--only') a.only = val(i++, f);
    else if (f === '--voice') a.voice = val(i++, f);
    else if (f === '--sample') a.sample = val(i++, f);
    else if (f === '--out') a.out = val(i++, f);
    else if (f === '--language-code') a.languageCode = val(i++, f);
    else throw new Error(`Bilinmeyen seçenek: ${f}`);
  }
  return a;
}
