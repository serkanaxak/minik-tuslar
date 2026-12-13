import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { passSetup, start, storedSettings, storedSetupDone } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: 0 });
  await page.goto('/');
});

/** Yalnız klavye: Tab ile hedefe git. */
async function tabTo(page: Page, role: 'button' | 'checkbox', name: string) {
  const target = page.getByRole(role, { name, exact: true });
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error(`Tab ile ulaşılamadı: ${name}`);
}

async function answerLock(page: Page, offset = 0) {
  const label = await page
    .getByTestId('lock-dialog')
    .locator('label')
    .innerText();
  const m = /(\d+) \+ (\d+)/.exec(label)!;
  await page.getByTestId('lock-answer').fill(String(+m[1]! + +m[2]! + offset));
  await page.keyboard.press('Enter');
}

test('yeni cihaz: kurulum klavyeyle tamamlanır, yenileyince yok', async ({
  page,
}) => {
  await expect(page.getByTestId('setup')).toBeVisible();
  await expect(page.getByTestId('start-screen')).toHaveCount(0);
  for (let i = 0; i < 3; i++) {
    await tabTo(page, 'button', 'İleri');
    await page.keyboard.press('Enter');
  }
  // Son adımda odak Oyna'da.
  await expect(page.getByRole('button', { name: 'Oyna' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('setup')).toHaveCount(0);
  // Aynı basış öğe göstermez, oyun başlar.
  await expect(page.getByTestId('item')).toHaveCount(0);
  await page.keyboard.press('a');
  await expect(page.getByTestId('item')).toHaveAttribute('data-item-id', 'cow');

  await expect.poll(() => storedSetupDone(page)).toBe(true);
  await page.reload();
  await expect(page.getByTestId('start-button')).toBeVisible();
  await expect(page.getByTestId('settings-button')).toBeVisible();
  await expect(page.getByTestId('setup')).toHaveCount(0);
});

test('Oyna’ya basılmadan yenilenirse kurulum yine çıkar, seçim kalır', async ({
  page,
}) => {
  const colors = page.getByRole('checkbox', { name: 'Renkler' });
  await colors.check();
  await expect
    .poll(() => storedSettings(page))
    .toMatchObject({ topics: ['animals', 'colors'] });
  await page.reload();
  await expect(page.getByTestId('setup')).toBeVisible();
  await expect(colors).toBeChecked();
});

test('iki konu karışık: ilk iki öğe farklı konudan', async ({ page }) => {
  await page.getByRole('checkbox', { name: 'Taşıtlar' }).check();
  await passSetup(page);
  const item = page.getByTestId('item');
  await page.keyboard.press('a');
  await expect(item).toHaveAttribute('src', /\/animals\//);
  await page.clock.runFor(15000);
  await page.keyboard.press('a');
  await expect(item).toHaveAttribute('src', /\/vehicles\//);
});

test('ayarlar: kilit sorusu → form → konu konu → Bitti → oyna', async ({
  page,
}) => {
  await page.getByRole('checkbox', { name: 'Taşıtlar' }).check();
  await passSetup(page);
  await page.reload();

  const settings = page.getByTestId('settings-button');
  const box = (await settings.boundingBox())!;
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(64);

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

test('başlat ekranı: üçgen görünür, daire 30vmin', async ({ page }) => {
  await passSetup(page);
  await page.reload();
  const button = page.getByTestId('start-button');
  const size = (await button.boundingBox())!;
  const icon = (await button.locator('svg').boundingBox())!;
  const vp = page.viewportSize()!;
  expect(size.width).toBeCloseTo(0.3 * Math.min(vp.width, vp.height), 0);
  expect(icon.width).toBeGreaterThan(size.width / 3);
});
