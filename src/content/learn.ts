import animals from '../../content/learn-animals.json';
import colors from '../../content/learn-colors.json';
import moves from '../../content/learn-moves.json';
import numbers from '../../content/learn-numbers.json';
import vehicles from '../../content/learn-vehicles.json';
import type { TopicId } from './index';

/**
 * Anlatım satırı (D-032). Ses yolu içerikte yok, sözleşmeyle kurulur.
 * Metin "{ad}, " ile başlayabilir; ad içerikte yalnız yer tutucudur (D-036).
 */
export interface LearnText {
  id: string;
  text: string;
}

export interface LearnLine extends LearnText {
  /** public/ altındaki yol */
  image: string;
}

/**
 * Cevap yolları (D-037, D-052). `onScreen`: seçim ekrandaki şekillerle (fare ya
 * da dokunma); değilse klavyeyle, çizimler yalnız gösterir.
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

export type LearnStep = LearnLine &
  StepExtras &
  (
    | { kind: 'subject' | 'name' | 'fact' | 'recap' }
    | { kind: 'question'; answer: AnswerMode; yes: LearnText; no: LearnText }
  );

export interface LearnSubtopic {
  /** Konudaki öğe id'si ya da grup id'si (ASCII, öğe id'leriyle çakışmaz) */
  id: string;
  /** Ayarlardaki ad; yoksa öğenin tr adı (D-045) */
  label?: string;
  /** subject, örnek çiftleri (name + fact), bir question, sonda recap */
  steps: readonly LearnStep[];
}

export interface LearnLevel {
  age: number;
  lang: 'tr' | 'en';
  intro: LearnLine;
  instructionShapes: LearnText;
  instructionKeys: LearnText;
  instructionTriangle: LearnText;
  instructionHalves: LearnText;
  noAnswer: LearnText;
  outro: LearnLine;
  subtopics: readonly LearnSubtopic[];
}

export type MoveDirection = 'up' | 'down';

export interface LearnMove {
  id: string;
  /** Cevap oku: yukarı ya da aşağı */
  direction: MoveDirection;
  image: string;
  request: LearnText;
  done: LearnText;
}

/** İsteğe bağlı hareket adımları (D-048): konudan ve yaştan bağımsız. */
export interface LearnMoves {
  lang: 'tr';
  instructionUp: LearnText;
  instructionDown: LearnText;
  instructionTouch: LearnText;
  moves: readonly LearnMove[];
}

export const MOVES = moves as LearnMoves;

/** Ok tuşu çizimleri (dokunmatikte aynısı düğme) */
export const ARROW_PATHS: Record<MoveDirection, string> = {
  up: 'assets/img/learn/key-up.svg',
  down: 'assets/img/learn/key-down.svg',
};

export const LEARN: Partial<Record<TopicId, readonly LearnLevel[]>> = {
  animals: animals.levels as LearnLevel[],
  colors: colors.levels as LearnLevel[],
  vehicles: vehicles.levels as LearnLevel[],
  numbers: numbers.levels as LearnLevel[],
};

export function getLearnLevel(topic: TopicId, age: number): LearnLevel | null {
  return LEARN[topic]?.find((l) => l.age === age) ?? null;
}
