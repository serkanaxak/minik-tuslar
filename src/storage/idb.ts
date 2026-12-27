import type { KeyValueStore } from './profile';

const DB_NAME = 'minik-tuslar';
const DB_VERSION = 1;

/** data-model.md'deki bütün depolar v1'de kurulur. */
function createStores(db: IDBDatabase) {
  db.createObjectStore('profiles', { keyPath: 'id' });
  db.createObjectStore('progress', { keyPath: ['profileId', 'levelId'] });
  db.createObjectStore('customLevels', { keyPath: 'id' });
  db.createObjectStore('recordings', { keyPath: ['itemId', 'lang'] });
  db.createObjectStore('app');
}

function done<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** IndexedDB yoksa ya da açılamazsa reddeder. */
export async function openStore(): Promise<KeyValueStore> {
  const open = indexedDB.open(DB_NAME, DB_VERSION);
  open.onupgradeneeded = () => createStores(open.result);
  const db = await done(open);
  db.onversionchange = () => db.close();

  return {
    async get(store, key) {
      return done(db.transaction(store).objectStore(store).get(key));
    },
    async getAll(store) {
      return done(db.transaction(store).objectStore(store).getAll());
    },
    put(store, value, key) {
      return new Promise((resolve, reject) => {
        const tx = db.transaction(store, 'readwrite');
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(tx.error);
        tx.objectStore(store).put(value, key);
      });
    },
    delete(store, key) {
      return new Promise((resolve, reject) => {
        const tx = db.transaction(store, 'readwrite');
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(tx.error);
        tx.objectStore(store).delete(key);
      });
    },
  };
}
