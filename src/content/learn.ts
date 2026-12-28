import animals from '../../content/learn-animals.json';
import colors from '../../content/learn-colors.json';
import letters from '../../content/learn-letters.json';
import ownName from '../../content/learn-name.json';
import ownLetters from '../../content/learn-own-letters.json';
import moves from '../../content/learn-moves.json';
import numbers from '../../content/learn-numbers.json';
import vehicles from '../../content/learn-vehicles.json';
import type { TopicId } from './index';

/** Öğrenme konuları: serbest modunkiler ve yalnız öğrenmede olan Harfler (F8-C) */
export type LearnTopicId = TopicId | 'letters';

/** `own-letters`: ad harfi bölümlerinin ses ve hareket dizini (F8-F); seviye değil */
export type ClipTopic = LearnTopicId | 'own-letters';

/**
 * Anlatım satırı (D-032). Ses yolu içerikte yok, sözleşmeyle kurulur.
 * Metin "{ad}, " ile başlayabilir; ad içerikte yalnız yer tutucudur (D-036).
 */
export interface LearnText {
  id: string;
  text: string;
  /** Üst seviyenin miras aldığı satır: sesi bu yaşın dizinindedir */
  audioAge?: number;
  /** Tek başına ünsüz söylenir: iki okunuşun ayrı ses dosyası var (D-058, D-068) */
  letterLine?: true;
  /** Başka konunun hazır sesi: `<konu>/age<yaş>/<satır>` (D-059) */
  from?: string;
}

export interface LearnLine extends LearnText {
  /** public/ altındaki yol; `glyph` olan satırda yok */
  image?: string;
  /** Resim yerine yazıyla çizilen büyük harf (D-059) */
  glyph?: string;
}

/**
 * Cevap yolları (D-037, D-052, D-053). `onScreen`: seçim ekrandakilerle (fare ya
 * da dokunma); değilse klavyeyle, ekrandakiler yalnız gösterir. Harf yollarında
 * çizim yok: harf metin olarak çizilir.
 */
export const ANSWER_PATHS = {
  shapes: {
    onScreen: true,
    yes: 'assets/img/learn/answer-yes.svg',
    no: 'assets/img/learn/answer-no.svg',
  },
  triangle: {
    onScreen: true,
    yes: 'assets/img/learn/answer-triangle.svg',
    no: 'assets/img/learn/answer-no.svg',
  },
  keys: {
    onScreen: false,
    yes: 'assets/img/learn/key-space.svg',
    no: 'assets/img/learn/key-enter.svg',
  },
  halves: {
    onScreen: false,
    yes: 'assets/img/learn/keys-left.svg',
    no: 'assets/img/learn/keys-right.svg',
  },
  /** Harf ya da rakam tuşu */
  letter: { onScreen: false, yes: null, no: null },
  /** Dokunmatikte iki büyük harf */
  letterTouch: { onScreen: true, yes: null, no: null },
} as const;

export type AnswerMode = keyof typeof ANSWER_PATHS;

/** Adımın isteğe bağlı alanları (D-044, D-045) */
export interface StepExtras {
  /** 1-10: görsel o kadar tekrar çizilir */
  count?: number;
  /** Görseli olan konu öğesinin id'si (doğal ses için) */
  item?: string;
  /** Satırdan sonra `item`in doğal sesi çalar */
  sound?: true;
}

/** Evet/hayır sorusunun cevap yolları */
export type YesNoMode = Exclude<AnswerMode, 'letter' | 'letterTouch'>;

export type Question =
  | { kind: 'question'; answer: YesNoMode; yes: LearnText; no: LearnText }
  | {
      kind: 'question';
      answer: 'letter';
      /** Sorulan büyük harf ya da rakam */
      letter: string;
      /** Dokunmatikte yanındaki, farklı görünen harf */
      other: string;
      yes: LearnText;
    };

export type LearnStep = LearnLine &
  StepExtras &
  ({ kind: 'subject' | 'name' | 'fact' | 'recap' } | Question);

export interface LearnSubtopic {
  /** Konudaki öğe id'si ya da grup id'si (ASCII, öğe id'leriyle çakışmaz) */
  id: string;
  /** Ayarlardaki ad; yoksa öğenin tr adı (D-045) */
  label?: string;
  /** subject, örnek çiftleri (name + fact), bir question, sonda recap */
  steps: readonly LearnStep[];
}

export interface LearnLevel {
  topic: LearnTopicId;
  age: number;
  lang: 'tr' | 'en';
  intro: LearnLine;
  /** Evet/hayır yönergeleri yalnız o soruları soran seviyede */
  instructionShapes?: LearnText;
  instructionKeys?: LearnText;
  instructionTriangle?: LearnText;
  instructionHalves?: LearnText;
  /** Yalnız harf soruları olan seviyede */
  instructionLetterTouch?: LearnText;
  noAnswer: LearnText;
  outro: LearnLine;
  subtopics: readonly LearnSubtopic[];
}

export type MoveType =
  | 'jump'
  | 'crouch'
  | 'arms-up'
  | 'arms-down'
  | 'arms-open'
  | 'clap'
  | 'wave'
  | 'march'
  | 'sway'
  /** Ayıcık'ı taklit et (F10-A); yalnız Hayat Bilgisi */
  | 'mime';

/** Tuş içerikte yazılmaz: türden çıkar (`domain/learn`, D-064) */
export interface LearnMove {
  type: MoveType;
  image: string;
  request: LearnText;
  done: LearnText;
}

/** İsteğe bağlı hareket adımları (D-048, D-064): bölüm başına bir, yaştan bağımsız. */
export interface LearnMoves {
  lang: 'tr';
  instructionUp: LearnText;
  instructionDown: LearnText;
  instructionTouch: LearnText;
  instructionSpace: LearnText;
  instructionCircle: LearnText;
  /** konu → alt konu id → hareket */
  topics: Record<ClipTopic, Record<string, LearnMove>>;
}

export const MOVES = moves as LearnMoves;

/** Ok tuşu çizimleri (dokunmatikte aynısı düğme) */
export const ARROW_PATHS: Record<'up' | 'down', string> = {
  up: 'assets/img/learn/key-up.svg',
  down: 'assets/img/learn/key-down.svg',
};

/** Alt konunun harf sorusu; `image` yoksa temel sorunun örneğinde sorulur */
export interface LetterQuestion extends LearnText {
  letter: string;
  other: string;
  image?: string;
  yes: LearnText;
}

/**
 * Kendi adının harfi (D-055, D-056): konudan bağımsız. Sıraya oyun kurulurken,
 * adın ilk harfine göre eklenir.
 */
export interface LearnName {
  age: number;
  lang: 'tr';
  instructionLetterTouch: LearnText;
  /** Bütün harflerde aynı karşılık */
  yes: LearnText;
  questions: readonly (LearnText & { letter: string; other: string })[];
}

/** Adın ilk harfi 9 harfte yoksa eklenen bölüm (F8-F); soruları F8-E'nindir. */
export interface OwnLetterSection {
  id: string;
  letter: string;
  /** subject, örnek çiftleri (name + fact), sonda recap */
  steps: readonly LearnStep[];
}

export interface OwnLetters {
  age: number;
  lang: 'tr';
  sections: readonly OwnLetterSection[];
}

/** Temel yaşın üstüne yalnız soruları değiştiren seviye (D-053). */
export interface LevelExtension {
  age: number;
  lang: 'tr' | 'en';
  base: number;
  instructionLetterTouch: LearnText;
  /** alt konu id → soru */
  questions: Record<string, LetterQuestion>;
}

/**
 * Tek başına duran büyük ünsüz ("K tuşunu"). Ünlünün adı ve sesi aynıdır:
 * tek dosya (D-068). Rakam sayılmaz.
 */
const LONE_CONSONANT = /(?<!\p{L})[BCÇDFGĞHJKLMNPRSŞTVYZ](?![\p{L}'’])/u;

/** Yalnız bu seviyenin kendi satırları işaretlenir, miras alınanlar değil. */
const marked = <T extends LearnText>(line: T): T =>
  LONE_CONSONANT.test(line.text) ? { ...line, letterLine: true } : line;

export const OWN_NAME: LearnName = {
  ...(ownName as LearnName),
  questions: (ownName as LearnName).questions.map(marked),
};

export const OWN_LETTERS: OwnLetters = {
  ...(ownLetters as OwnLetters),
  sections: (ownLetters as OwnLetters).sections.map((section) => ({
    ...section,
    steps: section.steps.map(marked),
  })),
};

/** İçerik dosyasındaki seviye: konusu yüklenirken eklenir */
type RawLevel = Omit<LearnLevel, 'topic'>;

/** Temel satırlar kopyalanmaz: kendi seslerini (`audioAge`) kullanır. */
function extendLevel(base: RawLevel, ext: LevelExtension): RawLevel {
  const inherit = <T extends LearnText>(line: T): T => ({
    ...line,
    audioAge: base.age,
  });
  return {
    age: ext.age,
    lang: ext.lang,
    intro: inherit(base.intro),
    instructionShapes: inherit(base.instructionShapes!),
    instructionKeys: inherit(base.instructionKeys!),
    instructionTriangle: inherit(base.instructionTriangle!),
    instructionHalves: inherit(base.instructionHalves!),
    instructionLetterTouch: ext.instructionLetterTouch,
    noAnswer: inherit(base.noAnswer),
    outro: inherit(base.outro),
    subtopics: base.subtopics.map((sub) => {
      const own = ext.questions[sub.id];
      if (!own) return { ...sub, steps: sub.steps.map(inherit) };
      const old = sub.steps.find((s) => s.kind === 'question')!;
      const { image = old.image, ...question } = own;
      const steps: LearnStep[] = sub.steps
        .filter((s) => s !== old)
        .map(inherit);
      // Grup simgesi (tanıtım, özet) aynı görseli taşıyabilir: bilgi satırı aranır
      const after = steps.findLastIndex(
        (s) => s.kind === 'fact' && s.image === image,
      );
      steps.splice(after + 1, 0, {
        ...marked(question),
        yes: marked(question.yes),
        kind: 'question',
        answer: 'letter',
        image,
        ...(old.count ? { count: old.count } : {}),
      });
      return { ...sub, steps };
    }),
  };
}

function levelsOf(
  topic: LearnTopicId,
  file: { levels: unknown[] },
): LearnLevel[] {
  const out: RawLevel[] = [];
  for (const raw of file.levels as (RawLevel | LevelExtension)[]) {
    out.push(
      'base' in raw
        ? extendLevel(
            out.find((l) => l.age === raw.base)!,
            raw,
          )
        : raw,
    );
  }
  return out.map((level) => ({ ...level, topic }));
}

/** Harfler konusunda her satır bu seviyenindir: harf söylenenler işaretlenir. */
function lettersLevel(level: LearnLevel): LearnLevel {
  return {
    ...level,
    intro: marked(level.intro),
    subtopics: level.subtopics.map((sub) => ({
      ...sub,
      steps: sub.steps.map((step) =>
        step.kind === 'question' && step.answer === 'letter'
          ? { ...marked(step), yes: marked(step.yes) }
          : marked(step),
      ),
    })),
  };
}

export const LEARN: Partial<Record<LearnTopicId, readonly LearnLevel[]>> = {
  animals: levelsOf('animals', animals),
  colors: levelsOf('colors', colors),
  vehicles: levelsOf('vehicles', vehicles),
  numbers: levelsOf('numbers', numbers),
  letters: levelsOf('letters', letters).map(lettersLevel),
};

export function getLearnLevel(
  topic: LearnTopicId,
  age: number,
): LearnLevel | null {
  return LEARN[topic]?.find((l) => l.age === age) ?? null;
}
