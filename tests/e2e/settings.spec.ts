import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

function ids(topic: string): string[] {
  const url = new URL(`../../content/${topic}.json`, import.meta.url);
  return (JSON.parse(readFileSync(url, 'utf8')) as { id: string }[]).map(
    (i) => i.id,
  );
}

async function start(page: Page) {
  await page.getByTestId('start-button').click();
  await expect(page.getByTestId('start-screen')).toHaveCount(0);
}

async function openParent(page: Page) {
  const vp = page.viewportSize()!;
  await page.mouse.move(vp.width - 20, 20);
  await page.mouse.down();
  await page.clock.runFor(3000);
  await page.mouse.up();
  const label = await page
    .getByTestId('lock-dialog')
    .locator('label')
    .innerText();
  const m = /(\d+) \+ (\d+)/.exec(label)!;
  await page.getByTestId('lock-answer').fill(String(+m[1]! + +m[2]!));
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('parent-home')).toBeVisible();
}

/** Yalnız klavye: odakla ve boşlukla seç. */
async function choose(page: Page, role: 'checkbox' | 'radio', name: string) {
  await page.getByRole(role, { name, exact: true }).focus();
  await page.keyboard.press('Space');
}

/** Cihazda saklanan ayar (yazma eşzamansız: yenilemeden önce beklenir). */
function storedSettings(page: Page) {
  return page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const open = indexedDB.open('minik-tuslar');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const get = db
            .transaction('profiles')
            .objectStore('profiles')
            .get('default');
          get.onerror = () => reject(get.error);
          get.onsuccess = () => {
            db.close();
            resolve((get.result as { settings?: unknown })?.settings);
          };
        };
      }),
  );
}

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: 0 });
  await page.goto('/');
  await start(page);
  await openParent(page);
});

test('üç ayar klavyeyle değişir ve yenilemeden sonra korunur', async ({
  page,
}) => {
  const box = (name: string) => page.getByRole('checkbox', { name });
  const radio = (name: string) =>
    page.getByRole('radio', { name, exact: true });

  // Son seçili konu kaldırılamaz.
  await choose(page, 'checkbox', 'Hayvanlar');
  await expect(box('Hayvanlar')).toBeChecked();

  await choose(page, 'checkbox', 'Renkler');
  await choose(page, 'checkbox', 'Hayvanlar');
  await choose(page, 'radio', 'Harfe göre');
  await choose(page, 'radio', 'İkisi');

  await expect
    .poll(() => storedSettings(page))
    .toMatchObject({ topics: ['colors'], mode: 'letter', language: 'both' });
  await page.reload();
  await start(page);
  // İlk öğe saklanan konudan gelir.
  await page.keyboard.press('a');
  await expect(page.getByTestId('item')).toHaveAttribute(
    'data-item-id',
    ids('colors')[0]!,
  );
  await openParent(page);
  await expect(box('Renkler')).toBeChecked();
  await expect(box('Hayvanlar')).not.toBeChecked();
  await expect(radio('Harfe göre')).toBeChecked();
  await expect(radio('İkisi')).toBeChecked();
});

test('iki konu: birincinin son öğesinden sonra ikincinin ilk öğesi', async ({
  page,
}) => {
  const colors = ids('colors');
  await choose(page, 'checkbox', 'Renkler');
  await choose(page, 'checkbox', 'Taşıtlar');
  await choose(page, 'checkbox', 'Hayvanlar');
  await page.getByRole('button', { name: 'Oyuna dön' }).click();

  const item = page.getByTestId('item');
  for (const id of [...colors, ids('vehicles')[0]!]) {
    await page.keyboard.press('a');
    await expect(item).toHaveAttribute('data-item-id', id);
    await page.clock.runFor(2000);
  }
});
