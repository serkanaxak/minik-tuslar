import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

/** Başlat ekranındaki büyük oynat. */
export async function start(page: Page) {
  await page.getByTestId('start-button').click();
  await expect(page.getByTestId('start-screen')).toHaveCount(0);
}

/** Cihazdaki `app.setupDone` (yazma eşzamansız: yenilemeden önce beklenir). */
function storedSetupDone(page: Page) {
  return page.evaluate(
    () =>
      new Promise<boolean>((resolve, reject) => {
        const open = indexedDB.open('minik-tuslar');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const get = db.transaction('app').objectStore('app').get('app');
          get.onerror = () => reject(get.error);
          get.onsuccess = () => {
            db.close();
            resolve(
              (get.result as { setupDone?: boolean })?.setupDone === true,
            );
          };
        };
      }),
  );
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
