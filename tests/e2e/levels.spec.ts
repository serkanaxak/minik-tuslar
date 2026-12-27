import { expect, test } from '@playwright/test';
import { NO_LOCK, start, storedCompanion, storedPassed } from './helpers';
import {
  AFTER_SEQUENCE_MS,
  finishLevel,
  item,
  key,
  openParent,
  playLevel,
  pressForItem,
  setup,
  stage,
} from './levelHelpers';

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
