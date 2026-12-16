import type { KeyValueStore } from './profile';

/** Testler için bellekte depo. */
export function fakeStore() {
  const data = new Map<string, unknown>();
  const store: KeyValueStore = {
    async get(name, key) {
      return data.get(`${name}/${String(key)}`);
    },
    async put(name, value, key) {
      const v = value as { id?: string; itemId?: string; lang?: string };
      const k = key ?? v.id ?? `${v.itemId},${v.lang}`;
      data.set(`${name}/${k}`, value);
    },
    async delete(name, key) {
      data.delete(`${name}/${String(key)}`);
    },
  };
  return { data, store };
}
