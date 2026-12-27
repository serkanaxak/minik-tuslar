import type { KeyValueStore } from './profile';

/** Testler için bellekte depo. */
export function fakeStore() {
  const data = new Map<string, unknown>();
  const store: KeyValueStore = {
    async get(name, key) {
      return data.get(`${name}/${String(key)}`);
    },
    async put(name, value, key) {
      const v = value as Record<string, string | undefined>;
      const k =
        key ??
        v.id ??
        (v.itemId ? `${v.itemId},${v.lang}` : `${v.profileId},${v.levelId}`);
      data.set(`${name}/${k}`, value);
    },
    async delete(name, key) {
      data.delete(`${name}/${String(key)}`);
    },
  };
  return { data, store };
}
