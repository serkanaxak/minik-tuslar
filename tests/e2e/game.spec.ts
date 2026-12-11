import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: 0 });
  await page.goto('/');
  await expect(page.locator('main')).toBeVisible();
});

test('tuş: 1. öğe, hemen tuş: aynı öğe + baloncuk, 2 sn sonra 2. öğe', async ({
  page,
}) => {
  const item = page.getByTestId('item');
  await page.keyboard.press('a');
  await expect(item).toHaveAttribute('data-item-id', 'cow');
  await page.keyboard.press('b');
  await expect(item).toHaveAttribute('data-item-id', 'cow');
  await expect(page.getByTestId('bubble')).toHaveCount(1);
  await page.clock.runFor(2000);
  await page.keyboard.press('c');
  await expect(item).toHaveAttribute('data-item-id', 'cat');
});

test('dokunma (pointer) aynı davranır', async ({ page }) => {
  const item = page.getByTestId('item');
  await page.mouse.click(100, 100);
  await expect(item).toHaveAttribute('data-item-id', 'cow');
  await page.mouse.click(120, 120);
  await expect(page.getByTestId('bubble')).toHaveCount(1);
  await page.clock.runFor(2000);
  await page.mouse.click(100, 100);
  await expect(item).toHaveAttribute('data-item-id', 'cat');
});
