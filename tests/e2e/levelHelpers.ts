import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { firstPlay, storedSettings } from './helpers';
import type { Choice } from './helpers';

/** En uzun ses dizisinden ve beklemeden uzun. */
export const AFTER_SEQUENCE_MS = 15000;

export const stage = (page: Page) => page.getByRole('main');
export const item = (page: Page) => page.getByTestId('item');
export const key = (page: Page, code: string) =>
  page.getByTestId(`key-${code}`);

export async function setup(page: Page, choices: Choice[] = []) {
  await page.clock.install({ time: 0 });
  await page.goto('/');
  // Saati durdur: süreler yalnız runFor ile aksın.
  await page.clock.pauseAt(60_000);
  await firstPlay(page, [['radio', 'Bölümler'], ...choices]);
  expect(await storedSettings(page)).toMatchObject({ mode: 'levels' });
  await expect(stage(page)).toHaveAttribute('data-level', 'b1');
}

/** Saati, koşul sağlanana dek ilerletir (ses çözme gerçek zamanda sürer). */
export async function runUntil(page: Page, check: () => Promise<boolean>) {
  await expect
    .poll(
      async () => {
        await page.clock.runFor(500);
        return check();
      },
      { intervals: [100], timeout: 30000 },
    )
    .toBe(true);
}

/**
 * Basışın kendi yeni öğesini getirdiğini doğrular. Ses gerçek zamanda çözülür:
 * yavaş makinede önceki sesin süresi saat ilerledikten sonra gelebilir ve basış
 * beklemeye düşüp yalnız baloncuk olur; o zaman saat ilerler, yeniden basılır.
 */
export async function pressForItem(page: Page, press: () => Promise<void>) {
  await item(page).evaluateAll((all) =>
    all.forEach((el) => el.setAttribute('data-seen', '')),
  );
  const fresh = page.locator('[data-testid="item"]:not([data-seen])');
  await runUntil(page, async () => {
    if ((await fresh.count()) > 0) return true;
    await press();
    return (await fresh.count()) > 0;
  });
}

/** Parlayan tuşa `times` kez basar; her biri yeni öğe getirir. */
export async function playLevel(
  page: Page,
  press: () => Promise<void>,
  times: number,
) {
  for (let i = 0; i < times; i++) {
    await pressForItem(page, press);
    if (i < times - 1) await page.clock.runFor(AFTER_SEQUENCE_MS);
  }
}

export async function finishLevel(page: Page, next: string) {
  await runUntil(
    page,
    async () => (await page.getByTestId('star').count()) > 0,
  );
  await expect(item(page)).toHaveCount(0);
  await runUntil(
    page,
    async () => (await stage(page).getAttribute('data-level')) === next,
  );
  await expect(page.getByTestId('star')).toHaveCount(0);
  await expect(item(page)).toHaveCount(0);
}

/** Oyunda köşeyi basılı tutup soruyu cevaplar (imleç kilidi kapalıyken). */
export async function openParent(page: Page) {
  await page.mouse.move(page.viewportSize()!.width - 20, 20);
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
