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

test('simgeler: manifest, sekme ve apple-touch-icon yerinde', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const manifestUrl = await page
    .locator('link[rel="manifest"]')
    .getAttribute('href');
  const manifest = (await (await request.get(manifestUrl!)).json()) as {
    icons: { src: string; sizes: string }[];
  };
  const touch = await page
    .locator('link[rel="apple-touch-icon"]')
    .getAttribute('href');
  const tab = await page.locator('link[rel="icon"]').getAttribute('href');
  expect((await request.get(tab!)).status()).toBe(200);

  const pngs = [...manifest.icons, { src: touch!, sizes: '180x180' }];
  expect(pngs).toHaveLength(4);
  for (const { src, sizes } of pngs) {
    const res = await request.get(new URL(src, page.url()).href);
    expect(res.status()).toBe(200);
    // PNG başlığı: genişlik 16., yükseklik 20. bayttan.
    const png = await res.body();
    expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`).toBe(sizes);
  }
});
