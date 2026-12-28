import type { Dict } from '../i18n/tr';

/**
 * Rehber seçenekleri (D-073): repodaki Fluent görselleri. Profildeki
 * `companion` alanı bu kimliklerden birini taşır.
 */
export interface Guide {
  id: string;
  /** public/ altında */
  image: string;
  nameKey: keyof Dict;
}

const guide = (id: string, image: string, nameKey: keyof Dict): Guide => ({
  id,
  image: `assets/img/${image}.svg`,
  nameKey,
});

const TEDDY = guide('teddy-bear', 'learn/teddy-bear', 'guideTeddyBear');

export const GUIDES: readonly Guide[] = [
  TEDDY,
  guide('cat', 'animals/cat', 'guideCat'),
  guide('dog', 'animals/dog', 'guideDog'),
  guide('rabbit', 'animals/rabbit', 'guideRabbit'),
  guide('panda', 'animals/panda', 'guidePanda'),
  guide('robot', 'learn/robot', 'guideRobot'),
];

/** Boş, bozuk ya da listede olmayan değer → oyuncak ayı. */
export function guideById(id: unknown): Guide {
  return GUIDES.find((g) => g.id === id) ?? TEDDY;
}
