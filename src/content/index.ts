import animals from '../../content/animals.json';

export type TopicId = 'animals';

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

export interface Topic {
  id: TopicId;
  items: readonly Item[];
}

export const TOPICS: readonly Topic[] = [
  { id: 'animals', items: animals as Item[] },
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
