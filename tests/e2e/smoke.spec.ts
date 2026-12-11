import { expect, test } from '@playwright/test';

test('sayfa açılır, konsol temiz, ağ yalnız kendi origin', async ({
  page,
  baseURL,
}) => {
  const errors: string[] = [];
  const foreign: string[] = [];
  const origin = new URL(baseURL!).origin;
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    if (r.url().startsWith('data:') || r.url().startsWith('blob:')) return;
    if (new URL(r.url()).origin !== origin) foreign.push(r.url());
  });

  await page.goto('/');
  await expect(page.locator('#root > main')).toBeVisible();
  await expect(page.locator('link[rel="manifest"]')).toHaveCount(1);
  await page.waitForLoadState('networkidle');

  expect(errors).toEqual([]);
  expect(foreign).toEqual([]);
});

test('service worker etkinleşir', async ({ page }) => {
  await page.goto('/');
  const state = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    return reg.active?.state;
  });
  expect(state).toBeTruthy();
});
