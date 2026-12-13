import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

/** Başlat ekranındaki büyük oynat. */
export async function start(page: Page) {
  await page.getByTestId('start-button').click();
  await expect(page.getByTestId('start-screen')).toHaveCount(0);
}

/** IndexedDB kaydı (yazma eşzamansız: yenilemeden önce `expect.poll` ile beklenir). */
function stored(page: Page, store: string, key: string) {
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

/** Cihazdaki `app.setupDone`. */
export async function storedSetupDone(page: Page) {
  const app = await stored(page, 'app', 'app');
  return (app as { setupDone?: boolean } | undefined)?.setupDone === true;
}

/** İlk açılış kurulumunu varsayılanlarla geçer; Oyna oyunu başlatır. */
export async function passSetup(page: Page) {
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'İleri' }).click();
  }
  await page.getByRole('button', { name: 'Oyna', exact: true }).click();
  await expect(page.getByTestId('setup')).toHaveCount(0);
  await expect.poll(() => storedSetupDone(page)).toBe(true);
}
