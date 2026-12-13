import colors from '../../content/learn-colors.json';
import type { TopicId } from './index';

/** Anlatım adımı (D-032). Ses yolu içerikte yok, sözleşmeyle kurulur. */
export interface LearnLine {
  id: string;
  text: string;
  /** public/ altındaki yol */
  image: string;
}

export interface LearnStep extends LearnLine {
  /** Bir örnek = aynı görselli name + fact */
  kind: 'color' | 'name' | 'fact';
}

export interface LearnSubtopic {
  /** Konudaki öğe id'si */
  id: string;
  steps: readonly LearnStep[];
}

export interface LearnLevel {
  age: number;
  lang: 'tr' | 'en';
  intro: LearnLine;
  outro?: LearnLine;
  subtopics: readonly LearnSubtopic[];
}

export const LEARN: Partial<Record<TopicId, readonly LearnLevel[]>> = {
  colors: colors.levels as LearnLevel[],
};

export function getLearnLevel(topic: TopicId, age: number): LearnLevel | null {
  return LEARN[topic]?.find((l) => l.age === age) ?? null;
}
