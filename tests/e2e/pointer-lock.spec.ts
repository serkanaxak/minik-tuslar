import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { firstPlay, start, storedSettings } from './helpers';

// Pointer Lock eski headless kabuğunda reddedilir: tam Chromium gerekir.
test.use({ channel: 'chromium' });

const locked = (page: Page) =>
  page.evaluate(() => document.pointerLockElement?.tagName ?? null);

test('imleç kilidi: açılışta kilitli, Esc bırakır, köşe kilitlemez; ayardan kapanır', async ({
  page,
}) => {
  await page.clock.install({ time: 0 });
  await page.goto('/');
  await firstPlay(page);
  await expect.poll(() => locked(page)).toBe('MAIN');

  // Kilitliyken fare basışı oyunda sayılır.
  await page.mouse.down();
  await page.mouse.up();
  await expect(page.getByTestId('item')).toBeVisible();

  await page.keyboard.press('Escape');
  await expect.poll(() => locked(page)).toBeNull();
  const vp = page.viewportSize()!;
  // Yalnız fare hareketi yeniden kilitlemez.
  await page.mouse.move(vp.width - 20, 20);
  expect(await locked(page)).toBeNull();
  await page.mouse.down();
  expect(await locked(page)).toBeNull();
  await page.clock.runFor(3000);
  await page.mouse.up();

  const dialog = page.getByTestId('lock-dialog');
  const text = (await dialog.locator('label').innerText()).trim();
  const m = /(\d+) \+ (\d+)/.exec(text)!;
  await page
    .getByTestId('lock-answer')
    .fill(String(Number(m[1]) + Number(m[2])));
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('parent-home')).toBeVisible();
  expect(await locked(page)).toBeNull();

  await page.getByRole('checkbox', { name: /imleç dışarı çıkmasın/ }).uncheck();
  await expect
    .poll(() => storedSettings(page))
    .toMatchObject({ pointerLock: false });
  await page.getByRole('button', { name: 'Oyunu bitir' }).click();
  await start(page);
  await page.keyboard.press('a');
  expect(await locked(page)).toBeNull();
});
