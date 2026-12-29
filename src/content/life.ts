import common from '../../content/life/common.json';
import tree from '../../content/life/tree.json';
import type { LearnText, MoveType, YesNoMode } from './learn';

/** Hayat Bilgisi içeriğinin biçimi (D-076..D-078, docs/plans/F10/README.md). */

/**
 * Ayıcık'ın pozları → çizimi (D-080). `normal` oturur, yanında bir nesne
 * olabilir; öbürleri eylemi kendi nesnesiyle gösterir, yanına nesne konmaz.
 * Yeni poz: `scripts/img/bear-poses.py`.
 */
export const BEAR_FACES = {
  normal: 'assets/img/learn/teddy-bear.svg',
  chewing: 'assets/img/life/bear-chewing.svg',
  eating: 'assets/img/life/bear-eating.svg',
  sleeping: 'assets/img/life/bear-sleeping.svg',
  washing: 'assets/img/life/bear-washing.svg',
  yawning: 'assets/img/life/bear-yawning.svg',
} as const;

export type BearFace = keyof typeof BEAR_FACES;

/** Sahne: Ayıcık ve en çok bir nesne (`image` yalnız `normal` ile) */
export interface LifeScene {
  face: BearFace;
  image?: string;
}

export type LifeStep = LearnText &
  LifeScene &
  (
    | { kind: 'story' }
    | { kind: 'question'; answer: YesNoMode; yes: LearnText; no: LearnText }
  );

export interface LifeMove extends LifeScene {
  type: MoveType;
  request: LearnText;
  done: LearnText;
}

/** `content/life/<başlık id>.json`: dosyası olan başlık hazırdır */
export interface LifeChapter {
  steps: readonly LifeStep[];
  move?: LifeMove;
}

/** Bütün bölümlerin ortak satırları */
export interface LifeCommon {
  lang: 'tr';
  age: number;
  intro: LearnText & LifeScene;
  instructionShapes: LearnText;
  instructionKeys: LearnText;
  instructionTriangle: LearnText;
  instructionHalves: LearnText;
  noAnswer: LearnText;
  outro: LearnText & LifeScene;
}

export interface LifeNode {
  /** İngilizce, küçük harf, tireli */
  id: string;
  /** Türkçe ad */
  label: string;
}

export interface LifeBranch extends LifeNode {
  headings: readonly LifeNode[];
}

export interface LifeTopic extends LifeNode {
  branches: readonly LifeBranch[];
}

/** Dizi sırası oynama sırasıdır */
export interface LifeTree {
  topics: readonly LifeTopic[];
}

export interface LifeCatalog {
  tree: LifeTree;
  common: LifeCommon;
  /** başlık id → bölüm */
  chapters: Readonly<Record<string, LifeChapter>>;
}

const files = import.meta.glob<LifeChapter>(
  [
    '../../content/life/*.json',
    '!../../content/life/tree.json',
    '!../../content/life/common.json',
  ],
  { eager: true, import: 'default' },
);

export const LIFE: LifeCatalog = {
  tree: tree as LifeTree,
  common: common as LifeCommon,
  chapters: Object.fromEntries(
    Object.entries(files).map(([path, chapter]) => [
      path.slice(path.lastIndexOf('/') + 1, -'.json'.length),
      chapter,
    ]),
  ),
};
