import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import {
  firstPlay,
  NO_LOCK,
  start,
  storedCompanion,
  storedPassed,
  storedSettings,
} from './helpers';
import type { Choice } from './helpers';

/** En uzun ses dizisinden ve beklemeden uzun. */
const AFTER_SEQUENCE_MS = 15000;

const stage = (page: Page) => page.getByRole('main');
const item = (page: Page) => page.getByTestId('item');
const key = (page: Page, code: string) => page.getByTestId(`key-${code}`);

async function setup(page: Page, choices: Choice[] = []) {
  await page.clock.install({ time: 0 });
  await page.goto('/');
  // Saati durdur: süreler yalnız runFor ile aksın.
  await page.clock.pauseAt(60_000);
  await firstPlay(page, [['radio', 'Bölümler'], ...choices]);
  expect(await storedSettings(page)).toMatchObject({ mode: 'levels' });
  await expect(stage(page)).toHaveAttribute('data-level', 'b1');
}

/** Saati, koşul sağlanana dek ilerletir (ses çözme gerçek zamanda sürer). */
async function runUntil(page: Page, check: () => Promise<boolean>) {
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
async function pressForItem(page: Page, press: () => Promise<void>) {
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
async function playLevel(
  page: Page,
  press: () => Promise<void>,
  times: number,
) {
  for (let i = 0; i < times; i++) {
    await pressForItem(page, press);
    if (i < times - 1) await page.clock.runFor(AFTER_SEQUENCE_MS);
  }
}

async function finishLevel(page: Page, next: string) {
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

test('yanlış tuş: baloncuk ve bakış; B1 → B2 kutlamayla', async ({ page }) => {
  // İmleç kilitliyken fare olayı sahneye gider, tuş çizimine tıklanamaz.
  await setup(page, [NO_LOCK]);
  await expect(item(page)).toHaveCount(0);
  await expect(key(page, 'Space')).toHaveAttribute('data-target', 'true');

  await page.keyboard.press('a');
  await expect(page.getByTestId('bubble')).toHaveCount(1);
  await expect(page.getByTestId('guide')).toHaveAttribute(
    'data-looking',
    'right',
  );
  await expect(item(page)).toHaveCount(0);
  // Çizime tıklamak da yanlış basıştır (D-037).
  await key(page, 'Space').click();
  await expect(item(page)).toHaveCount(0);
  await page.clock.runFor(3000);
  await expect(page.getByTestId('guide')).not.toHaveAttribute('data-looking');

  await playLevel(page, () => page.keyboard.press(' '), 5);
  await finishLevel(page, 'b2');
  await expect(key(page, 'Enter')).toBeVisible();
});

test('B3 oklarla rehber yürür, B5 öğenin baş harfi', async ({ page }) => {
  await setup(page);
  // Parlayan tuş hangisiyse ona basılır.
  const pressTarget = async () => {
    const id = await page
      .locator('[data-target="true"]')
      .getAttribute('data-testid');
    const code = id!.replace('key-', '');
    const digit = /^Digit(.)$/.exec(code)?.[1];
    if (digit) return page.keyboard.press(digit);
    const letter = /^(Key|Semicolon|Quote|Comma|Period|Bracket)/.test(code)
      ? await page.locator('[data-target="true"]').textContent()
      : null;
    return page.keyboard.press(letter ? letter.toLocaleLowerCase('tr') : code);
  };
  for (const next of ['b2', 'b3']) {
    await playLevel(page, pressTarget, 5);
    await finishLevel(page, next);
  }
  const guide = page.getByTestId('guide');
  await pressForItem(page, pressTarget);
  await expect(guide).toHaveAttribute('data-step', '1');
  await page.clock.runFor(AFTER_SEQUENCE_MS);
  await pressForItem(page, pressTarget);
  await expect(guide).toHaveAttribute('data-step', '0');
  await page.clock.runFor(AFTER_SEQUENCE_MS);
  await playLevel(page, pressTarget, 3);
  await finishLevel(page, 'b4');

  await pressForItem(page, pressTarget);
  await expect(item(page)).toHaveAttribute('data-item-id', 'one');
  await expect(page.getByTestId('dot')).toHaveCount(1);
  await page.clock.runFor(AFTER_SEQUENCE_MS);
  await playLevel(page, pressTarget, 4);
  await finishLevel(page, 'b5');

  // Konunun sırası B4'te ilerlemedi: sıradaki hayvanın harfi parlar.
  const letter = await page.locator('[data-target="true"]').textContent();
  await pressForItem(page, pressTarget);
  await expect(item(page)).toHaveCount(1);
  const name = await item(page).getAttribute('alt');
  expect(name!.toLocaleUpperCase('tr').startsWith(letter!)).toBe(true);
});

/** Oyunda köşeyi basılı tutup soruyu cevaplar (imleç kilidi kapalıyken). */
async function openParent(page: Page) {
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

test('seçilen rehber oyunda görünür ve yenilemeden sonra kalır', async ({
  page,
}) => {
  await setup(page, [NO_LOCK, ['radio', 'Kedi']]);
  const image = page.getByTestId('guide').locator('img');
  await expect(image).toHaveAttribute('src', /animals\/cat\.svg$/);
  await expect.poll(() => storedCompanion(page)).toBe('cat');
  await page.reload();
  await start(page);
  await expect(image).toHaveAttribute('src', /animals\/cat\.svg$/);
});

test('geçilen bölümden sürer; "Baştan başla" B1’e döndürür', async ({
  page,
}) => {
  await setup(page, [NO_LOCK]);
  await playLevel(page, () => page.keyboard.press(' '), 5);
  await expect.poll(() => storedPassed(page, 'b1')).toBe(true);
  await page.reload();
  await start(page);
  await expect(stage(page)).toHaveAttribute('data-level', 'b2');

  await openParent(page);
  await page.getByRole('button', { name: 'Baştan başla' }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'İlerleme silindi' }),
  ).toBeVisible();
  await expect.poll(() => storedPassed(page, 'b1')).toBe(false);
  await page.getByRole('button', { name: 'Oyuna dön' }).click();
  await expect(stage(page)).toHaveAttribute('data-level', 'b1');
});

test.describe('dokunmatik', () => {
  test.use({
    viewport: { width: 375, height: 667 },
    hasTouch: true,
    isMobile: true,
  });

  test('büyük daireler, yatay kaydırma yok, B5 iki harf', async ({ page }) => {
    await setup(page);
    await expect(page.getByTestId('keyboard')).toHaveCount(0);

    const circles = page.getByTestId('circles').getByRole('button');
    const fits = async () => {
      for (const box of await circles.evaluateAll((all) =>
        all.map((el) => el.getBoundingClientRect().toJSON() as DOMRect),
      )) {
        expect(box.width).toBeGreaterThanOrEqual(120);
        expect(box.height).toBeGreaterThanOrEqual(120);
        expect(box.left).toBeGreaterThanOrEqual(0);
        expect(box.right).toBeLessThanOrEqual(375);
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(375);
    };
    const tapTarget = () => page.locator('[data-target="true"]').tap();

    for (const [next, count] of [
      ['b2', 1],
      ['b3', 2],
      ['b4', 2],
      ['b5', 3],
    ] as const) {
      await expect(circles).toHaveCount(count);
      await fits();
      await playLevel(page, tapTarget, 5);
      await finishLevel(page, next);
    }

    await expect(circles).toHaveCount(2);
    await fits();
    // Öbür harf yanlış basıştır.
    await circles.and(page.locator(':not([data-target])')).tap();
    await expect(page.getByTestId('bubble')).toHaveCount(1);
    await expect(item(page)).toHaveCount(0);
    await pressForItem(page, tapTarget);
    await expect(item(page)).toHaveCount(1);
  });
});

test.describe('üzerine gelme de bildiren dokunmatik', () => {
  test.use({ hasTouch: true });

  test('ilk dokunuş daireleri açar, sonraki ilerletir', async ({ page }) => {
    // Playwright "üzerine gelme" bildiremez: sorgu elle olumsuz yapılır.
    await page.addInitScript(() => {
      const real = window.matchMedia.bind(window);
      window.matchMedia = (query) =>
        real(query.includes('hover: none') ? 'not all' : query);
    });
    await setup(page);
    await expect(page.getByTestId('keyboard')).toBeVisible();
    await key(page, 'Space').tap();
    await expect(page.getByTestId('keyboard')).toHaveCount(0);
    await expect(page.getByTestId('bubble')).toHaveCount(0);
    await expect(item(page)).toHaveCount(0);
    await page.getByRole('button', { name: 'Boşluk tuşu' }).tap();
    await expect(item(page)).toHaveCount(1);
  });
});
