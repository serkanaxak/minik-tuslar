import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { storedSetupDone } from './helpers';

// Sahte mikrofon; istekleri servis çalışanı değil sayfa yapsın (ağ denetimi).
test.use({
  serviceWorkers: 'block',
  permissions: ['microphone'],
  launchOptions: {
    args: [
      '--use-fake-device-for-media-stream',
      '--use-fake-ui-for-media-stream',
    ],
  },
});

/** Ad sesi yerine geçen kısa bir MP3. */
const FAKE_NAME = fileURLToPath(
  new URL('../../public/assets/audio/tr/colors/red.mp3', import.meta.url),
);

type Spy = { starts: number };

/** Kurulum: öğrenme modu. Çalınan ses parçaları sayılır, istekler toplanır. */
async function setup(page: Page) {
  const urls: string[] = [];
  page.on('request', (r) => urls.push(r.url()));
  await page.addInitScript(() => {
    const spy = window as unknown as { starts: number };
    spy.starts = 0;
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      spy.starts++;
      return start.apply(this, args);
    };
  });
  await page.goto('/');
  const next = page.getByRole('button', { name: 'İleri' });
  await page.getByRole('checkbox', { name: 'Renkler' }).check();
  await page.getByRole('checkbox', { name: 'Hayvanlar' }).uncheck();
  await next.click();
  await page.getByRole('radio', { name: 'Öğrenme' }).check();
  await next.click();
  await next.click();
  await page.getByRole('button', { name: 'Oyna', exact: true }).click();
  await expect(page.getByTestId('setup')).toHaveCount(0);
  // Yenilemeden önce kurulum kaydı yazılmış olmalı.
  await expect.poll(() => storedSetupDone(page)).toBe(true);
  return urls;
}

const starts = (page: Page) =>
  page.evaluate(() => (window as unknown as Spy).starts);

/** Başlat ekranından Ayarlar: toplama sorusunu çöz (oyuna basış olmaz). */
async function openSettings(page: Page) {
  await page.reload();
  await page.getByRole('button', { name: 'Ayarlar' }).click();
  const label = await page
    .getByTestId('lock-dialog')
    .locator('label')
    .innerText();
  const m = /(\d+) \+ (\d+)/.exec(label)!;
  await page.getByTestId('lock-answer').fill(String(+m[1]! + +m[2]!));
  await page.keyboard.press('Enter');
}

/** Ayarlardan çık ve oyunu başlat. */
async function play(page: Page) {
  await page.getByRole('button', { name: 'Bitti' }).click();
  await page.getByTestId('start-button').click();
}

/** İlk satır ({ad} ile başlar) çalar; kaç parça başladığı döner. */
async function playIntro(page: Page) {
  const before = await starts(page);
  await page.keyboard.press('a');
  await expect(page.getByTestId('item')).toHaveAttribute(
    'data-step-id',
    'intro',
  );
  await expect.poll(async () => (await starts(page)) - before).not.toBe(0);
  return (await starts(page)) - before;
}

const saved = (page: Page) => page.getByText('Ad sesi kayıtlı.');

function expectSameOrigin(page: Page, urls: string[]) {
  const origin = new URL(page.url()).origin;
  expect(
    urls.filter((u) => u.startsWith('http') && new URL(u).origin !== origin),
  ).toEqual([]);
  expect(urls.filter((u) => u.includes('learn.name'))).toEqual([]);
}

test('dosya içe aktarılır, öğrenmede ad parçası çalar; silinince adsız', async ({
  page,
}) => {
  const urls = await setup(page);
  await openSettings(page);
  await page.getByLabel('Ad', { exact: true }).fill('Deniz');
  await page.getByLabel('Ses dosyası seç').setInputFiles({
    name: 'buyuk.mp3',
    mimeType: 'audio/mpeg',
    buffer: Buffer.alloc(2_000_001),
  });
  await expect(page.getByText('Dosya çok büyük')).toBeVisible();
  await page.getByLabel('Ses dosyası seç').setInputFiles(FAKE_NAME);
  await expect(saved(page)).toBeVisible();
  await play(page);
  expect(await playIntro(page)).toBe(2);

  await openSettings(page);
  await expect(page.getByLabel('Ad', { exact: true })).toHaveValue('Deniz');
  await page.getByRole('button', { name: 'Sil' }).click();
  await expect(page.getByText('Ad sesi yok.')).toBeVisible();
  await expect(
    page.getByRole('button', { name: /Sesinle kaydet/ }),
  ).toBeFocused();
  await play(page);
  expect(await playIntro(page)).toBe(1);
  expectSameOrigin(page, urls);
});

test('sahte mikrofonla kayıt; öğrenmede ad parçası', async ({ page }) => {
  const urls = await setup(page);
  await openSettings(page);
  await page.getByRole('button', { name: /Sesinle kaydet/ }).click();
  // 2 sn sonra kendiliğinden biter.
  await expect(saved(page)).toBeVisible({ timeout: 10000 });
  await play(page);
  expect(await playIntro(page)).toBe(2);
  expectSameOrigin(page, urls);
});

test('ad kutusu ve dosya düğmesi dar değil; onay kutuları 20 px', async ({
  page,
}) => {
  await setup(page);
  await openSettings(page);
  const name = page.getByLabel('Ad', { exact: true });
  await name.fill('Deneme');
  const file = page.getByLabel('Ses dosyası seç');
  for (const size of [
    { width: 375, height: 667 },
    { width: 1280, height: 800 },
  ]) {
    await page.setViewportSize(size);
    for (const input of [name, file]) {
      const box = (await input.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(input === name ? 160 : 120);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(size.width);
    }
    const toggle = page.getByRole('checkbox').first();
    expect((await toggle.boundingBox())!.width).toBe(20);
    expect(
      await page.evaluate(() =>
        [...document.querySelectorAll('.parent-scroll, html')].every(
          (e) => e.scrollWidth <= e.clientWidth,
        ),
      ),
    ).toBe(true);
  }
});
