import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

/** Başlat ekranındaki "Oyuna başla" (ilk oyundan sonra doğrudan oyun). */
export async function start(page: Page) {
  await page.getByTestId('start-button').click();
  await expect(page.getByTestId('start-screen')).toHaveCount(0);
}

/** IndexedDB kaydı (yazma eşzamansız: yenilemeden önce `expect.poll` ile beklenir). */
function stored(page: Page, store: string, key: string | string[]) {
  return page.evaluate(
    ([store, key]) =>
      new Promise<unknown>((resolve, reject) => {
        const open = indexedDB.open('minik-tuslar');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const get = db.transaction(store).objectStore(store).get(key);
          get.onerror = () => reject(get.error);
          get.onsuccess = () => {
            db.close();
            resolve(get.result);
          };
        };
      }),
    [store, key] as const,
  );
}

/** Cihazda saklanan profil ayarı. */
export async function storedSettings(page: Page) {
  const profile = await stored(page, 'profiles', 'default');
  return (profile as { settings?: unknown } | undefined)?.settings;
}

/** Cihazdaki profilin rehberi. */
export async function storedCompanion(page: Page) {
  const profile = await stored(page, 'profiles', 'default');
  return (profile as { companion?: string } | undefined)?.companion;
}

/** Bölüm geçildi olarak saklandı mı. */
export async function storedPassed(page: Page, levelId: string) {
  return (await stored(page, 'progress', ['default', levelId])) !== undefined;
}

/** Cihazdaki `app.howToSeen`. */
export async function storedHowToSeen(page: Page) {
  const app = await stored(page, 'app', 'app');
  return (app as { howToSeen?: boolean } | undefined)?.howToSeen === true;
}

/** Cihazdaki özel bölümler. */
export async function storedCustomLevels(page: Page) {
  return page.evaluate(
    () =>
      new Promise<{ id: string; name: string; keys: string[] }[]>(
        (resolve, reject) => {
          const open = indexedDB.open('minik-tuslar');
          open.onerror = () => reject(open.error);
          open.onsuccess = () => {
            const db = open.result;
            const get = db
              .transaction('customLevels')
              .objectStore('customLevels')
              .getAll();
            get.onerror = () => reject(get.error);
            get.onsuccess = () => {
              db.close();
              resolve(get.result);
            };
          };
        },
      ),
  );
}

export type Choice = [role: 'checkbox' | 'radio', name: string];

/**
 * İmleç kilidi ayarını kapatır (varsayılan açık): köşeyi fareyle tutan, kilitle
 * ilgisi olmayan testler için. Kilitli akış `pointer-lock.spec.ts`'te.
 */
export const NO_LOCK: Choice = [
  'checkbox',
  'Oyunda imleç dışarı çıkmasın (Esc bırakır)',
];

/**
 * Yeni cihazda: (istenirse) kilitsiz ayarlarda seç ve kapat, sonra
 * "Oyuna başla" → "Atla". Dönüşte oyun açık, seçimler saklı.
 */
export async function firstPlay(page: Page, choices: Choice[] = []) {
  if (choices.length > 0) {
    await page.getByTestId('settings-button').click();
    for (const [role, name] of choices) {
      await page.getByRole(role, { name, exact: true }).click();
    }
    await page.getByRole('button', { name: 'Bitti' }).click();
  }
  await page.getByTestId('start-button').click();
  await page.getByRole('button', { name: 'Atla' }).click();
  await expect(page.getByTestId('how-to')).toHaveCount(0);
  await expect.poll(() => storedHowToSeen(page)).toBe(true);
}
