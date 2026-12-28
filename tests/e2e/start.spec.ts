import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { firstPlay, start, storedHowToSeen, storedSettings } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: 0 });
  await page.goto('/');
});

const SIZES = [
  { width: 375, height: 667 },
  { width: 667, height: 375 },
  { width: 1280, height: 800 },
];

async function answerLock(page: Page, offset = 0) {
  const label = await page
    .getByTestId('lock-dialog')
    .locator('label')
    .innerText();
  const m = /(\d+) \+ (\d+)/.exec(label)!;
  await page.getByTestId('lock-answer').fill(String(+m[1]! + +m[2]! + offset));
  await page.keyboard.press('Enter');
}

/** Sayfada ve verilen kapsayıcıda kaydırma yok. */
const fits = (page: Page, testId: string) =>
  page
    .getByTestId(testId)
    .evaluate((el) =>
      [el, document.documentElement].every(
        (e) =>
          e.scrollWidth <= e.clientWidth && e.scrollHeight <= e.clientHeight,
      ),
    );

test('yeni cihaz: başlat ekranı kaydırmasız; Atla ile oyun; sonra doğrudan oyun', async ({
  page,
}) => {
  await expect(page.getByTestId('start-screen')).toBeVisible();
  for (const size of SIZES) {
    await page.setViewportSize(size);
    expect(await fits(page, 'start-screen')).toBe(true);
    const play = (await page.getByTestId('start-button').boundingBox())!;
    expect(Math.min(play.width, play.height)).toBeGreaterThanOrEqual(96);
    for (const name of ['Ayarlar', 'Nasıl oynanır']) {
      const box = (await page.getByRole('button', { name }).boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(64);
      expect(box.y).toBeGreaterThan(play.y + play.height);
    }
    const hint = (await page.getByTestId('exit-hint').boundingBox())!;
    expect(hint.height).toBeLessThan(30); // tek satır
    // Logo (D-075): yüklü, düğmenin üstünde, alanı oynat dairesinden küçük.
    const logo = page.getByTestId('start-logo');
    await expect(logo).toBeVisible();
    await expect
      .poll(() => logo.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0);
    const mark = (await logo.boundingBox())!;
    const circle = (await page.locator('.start-circle').boundingBox())!;
    expect(mark.y + mark.height).toBeLessThanOrEqual(play.y);
    expect(mark.width * mark.height).toBeLessThan(circle.width * circle.height);
  }
  // Çok alçak ekran: logo gizlenir, kaydırma yok.
  await page.setViewportSize({ width: 568, height: 320 });
  await expect(page.getByTestId('start-logo')).toBeHidden();
  expect(await fits(page, 'start-screen')).toBe(true);

  await page.getByRole('button', { name: 'Oyuna başla' }).click();
  await expect(page.getByTestId('how-to')).toBeVisible();
  for (const size of SIZES) {
    await page.setViewportSize(size);
    expect(await fits(page, 'how-to')).toBe(true);
  }
  // "Nasıl oynanır" açıkken tuş öğe göstermez.
  await page.keyboard.press('a');
  await expect(page.getByTestId('item')).toHaveCount(0);
  await page.getByRole('button', { name: 'Atla' }).click();
  await expect(page.getByTestId('how-to')).toHaveCount(0);
  await page.keyboard.press('a');
  await expect(page.getByTestId('item')).toHaveAttribute('data-item-id', 'cow');

  await expect.poll(() => storedHowToSeen(page)).toBe(true);
  await page.reload();
  await start(page);
  await expect(page.getByTestId('how-to')).toHaveCount(0);
  await page.keyboard.press('a');
  await expect(page.getByTestId('item')).toHaveAttribute('data-item-id', 'cow');
});

test('klavye: odak "Başla"da; aynı basış öğe göstermez', async ({ page }) => {
  await page.getByTestId('start-button').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Başla' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('how-to')).toHaveCount(0);
  await expect(page.getByTestId('item')).toHaveCount(0);
});

test('"Nasıl oynanır" başlat ekranından: Kapat geri döner, ilk oyun sayılmaz', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Nasıl oynanır' }).click();
  await expect(page.getByTestId('how-to')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Atla' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Kapat' }).click();
  await expect(page.getByTestId('start-screen')).toBeVisible();
  expect(await storedHowToSeen(page)).toBe(false);
  await page.getByTestId('start-button').click();
  await page.getByRole('button', { name: 'Başla' }).click();
  await expect.poll(() => storedHowToSeen(page)).toBe(true);
});

test('ayarlar: ilk oyundan önce kilitsiz, sonra kilit sorusu', async ({
  page,
}) => {
  const settings = page.getByTestId('settings-button');
  await settings.click();
  await expect(page.getByTestId('lock-dialog')).toHaveCount(0);
  await page.getByRole('checkbox', { name: 'Renkler' }).check();
  await expect
    .poll(() => storedSettings(page))
    .toMatchObject({ topics: ['animals', 'colors'] });
  await page.reload();
  // Henüz oynanmadı: seçim kalır, ayarlar yine kilitsiz.
  await settings.click();
  await expect(page.getByRole('checkbox', { name: 'Renkler' })).toBeChecked();
  await page.getByRole('button', { name: 'Bitti' }).click();
  await firstPlay(page);
  await page.reload();

  // Yanlış cevap: form açılmaz.
  await settings.click();
  await expect(page.getByTestId('parent-home')).toHaveCount(0);
  await answerLock(page, 1);
  await expect(page.getByTestId('parent-home')).toHaveCount(0);
  await expect(page.getByTestId('start-screen')).toBeVisible();

  await settings.click();
  await answerLock(page);
  await page.getByRole('radio', { name: 'Konu konu' }).check();
  await page.getByRole('button', { name: 'Bitti' }).click();

  await start(page);
  const item = page.getByTestId('item');
  await page.keyboard.press('a');
  await expect(item).toHaveAttribute('data-item-id', 'cow');
  await page.clock.runFor(15000);
  await page.keyboard.press('a');
  await expect(item).toHaveAttribute('data-item-id', 'cat');
});

test('eski kurulumlu cihaz (setupDone): ayarlar kilitli, Nasıl oynanır yine çıkar', async ({
  page,
}) => {
  await expect(page.getByTestId('start-screen')).toBeVisible();
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('minik-tuslar');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction('app', 'readwrite');
          tx.objectStore('app').put({ setupDone: true }, 'app');
          tx.onabort = () => reject(tx.error);
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
        };
      }),
  );
  await page.reload();
  await page.getByTestId('settings-button').click();
  await expect(page.getByTestId('lock-dialog')).toBeVisible();
  await expect(page.getByTestId('parent-home')).toHaveCount(0);
  await page.getByRole('button', { name: 'Vazgeç' }).click();
  await page.getByTestId('start-button').click();
  await expect(page.getByTestId('how-to')).toBeVisible();
});

test('ayarlarda "Öğrenme" tek tık: Bitti → oyna → öğrenme girişi', async ({
  page,
}) => {
  await firstPlay(page, [['radio', 'Öğrenme']]);
  await page.keyboard.press('a');
  await expect(page.getByTestId('item')).toHaveAttribute(
    'data-step-id',
    'intro',
  );
});

test('iki konu karışık: ilk iki öğe farklı konudan', async ({ page }) => {
  await firstPlay(page, [['checkbox', 'Taşıtlar']]);
  const item = page.getByTestId('item');
  await page.keyboard.press('a');
  await expect(item).toHaveAttribute('src', /\/animals\//);
  await page.clock.runFor(15000);
  await page.keyboard.press('a');
  await expect(item).toHaveAttribute('src', /\/vehicles\//);
});

test('başlat ekranı: üçgen görünür, daire 30vmin', async ({ page }) => {
  const circle = page.locator('.start-circle');
  const size = (await circle.boundingBox())!;
  const icon = (await circle.locator('svg').boundingBox())!;
  const vp = page.viewportSize()!;
  expect(size.width).toBeCloseTo(0.3 * Math.min(vp.width, vp.height), 0);
  expect(icon.width).toBeGreaterThan(size.width / 3);
});
