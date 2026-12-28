import { normalizeCustomLevels } from '../domain/customLevels';
import type { CustomLevel } from '../domain/customLevels';
import { PROFILE_ID } from './profile';
import type { KeyValueStore } from './profile';

/** Bütün profillerin özel bölümleri, eklenme sırasıyla; bozuk kayıt atlanır. */
export async function loadCustomLevels(
  store: KeyValueStore,
): Promise<CustomLevel[]> {
  return normalizeCustomLevels(await store.getAll('customLevels'));
}

export function saveCustomLevel(
  store: KeyValueStore,
  { id, name, topic, keys, goal }: CustomLevel,
): Promise<void> {
  return store.put('customLevels', {
    id,
    profileId: null,
    name,
    topic,
    keys,
    goal,
  });
}

/** Bölüm ilerlemesiyle birlikte silinir. */
export async function deleteCustomLevel(
  store: KeyValueStore,
  id: string,
): Promise<void> {
  await store.delete('customLevels', id);
  await store.delete('progress', [PROFILE_ID, id]);
}
