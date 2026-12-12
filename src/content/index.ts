import animals from '../../content/animals.json';
import colors from '../../content/colors.json';
import numbers from '../../content/numbers.json';
import vehicles from '../../content/vehicles.json';

export type TopicId = 'animals' | 'colors' | 'vehicles' | 'numbers';

export interface Item {
  id: string;
  tr: string;
  en: string;
  letterTr: string;
  letterEn: string;
  /** public/ altındaki yol, ör. assets/img/animals/cow.svg */
  image: string;
  sound?: string;
}

export interface ColorItem extends Item {
  /** Gerçek renk, #rrggbb */
  hex: string;
  /** O renkteki nesnenin görseli (D-025) */
  altImage: string;
}

export interface NumberItem extends Item {
  /** 1-10 */
  value: number;
}

export interface Topic {
  id: TopicId;
  items: readonly Item[];
}

export const COLORS: readonly ColorItem[] = colors;
export const NUMBERS: readonly NumberItem[] = numbers;

export const TOPICS: readonly Topic[] = [
  { id: 'animals', items: animals },
  { id: 'colors', items: COLORS },
  { id: 'vehicles', items: vehicles },
  { id: 'numbers', items: NUMBERS },
];

/** Öğe anahtarı: animals.cow */
export function itemKey(topic: TopicId, id: string): string {
  return `${topic}.${id}`;
}

export function getTopic(id: TopicId): Topic {
  const topic = TOPICS.find((t) => t.id === id);
  if (!topic) throw new Error(`Bilinmeyen konu: ${id}`);
  return topic;
}
