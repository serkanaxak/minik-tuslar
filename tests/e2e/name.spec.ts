import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { firstPlay } from './helpers';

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

/** Başlayan ses parçalarını sayar. */
async function spyStarts(page: Page) {
  await page.addInitScript(() => {
    const spy = window as unknown as { starts: number };
    spy.starts = 0;
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      spy.starts++;
      return start.apply(this, args);
    };
  });
}

/** Öğrenme modunda ilk oyun. Çalınan ses parçaları sayılır, istekler toplanır. */
async function setup(page: Page) {
  const urls: string[] = [];
  page.on('request', (r) => urls.push(r.url()));
  await spyStarts(page);
  await page.goto('/');
  await firstPlay(page, [['radio', 'Öğrenme']]);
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
    // Onay kutuları yalnız serbest modda (D-040).
    await page.getByRole('radio', { name: 'Sıradaki', exact: true }).check();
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

test('serbest modda her 5. öğede ad + "bak!"; ad sesi yokken yok', async ({
  page,
}) => {
  const urls: string[] = [];
  page.on('request', (r) => urls.push(r.url()));
  await spyStarts(page);
  await page.clock.install();
  await page.goto('/');
  await firstPlay(page);

  /** Beş öğede başlayan ses parçası sayıları. */
  const fiveItems = async () => {
    const counts: number[] = [];
    for (let i = 0; i < 5; i++) {
      await page.clock.fastForward(20000);
      const before = await starts(page);
      await page.keyboard.press('a');
      await expect.poll(async () => (await starts(page)) - before).not.toBe(0);
      counts.push((await starts(page)) - before);
    }
    return counts;
  };
  const looks = () => urls.filter((u) => u.endsWith('/common/look.mp3'));

  await page.reload();
  await page.getByTestId('start-button').click();
  const plain = await fiveItems();
  expect(looks()).toEqual([]);

  await openSettings(page);
  await page.getByLabel('Ses dosyası seç').setInputFiles(FAKE_NAME);
  await expect(saved(page)).toBeVisible();
  // Önyükleme sayfa açılınca: oyun başlat ekranının altında kuruludur.
  const preloaded = page.waitForResponse((r) =>
    r.url().endsWith('/tr/common/look.mp3'),
  );
  await page.reload();
  await page.getByTestId('start-button').click();
  await (await preloaded).finished();
  // Ad ve "bak!" yalnız 5. öğede öne eklenir.
  expect(await fiveItems()).toEqual(plain.map((n, i) => (i === 4 ? n + 2 : n)));
  expectSameOrigin(page, urls);
});

const PACK = '/assets/names/tr/names.bin';
const packButton = (page: Page) =>
  page.getByRole('button', { name: 'Hazır sesi kullan' });
const nameBox = (page: Page) => page.getByLabel('Ad', { exact: true });

test('hazır ad: tek sabit istek, Range yok; ses öğrenme ve serbest modda çalar', async ({
  page,
}) => {
  const urls = await setup(page);
  const packRequests: { url: string; range: string | undefined }[] = [];
  page.on('request', (r) => {
    if (r.url().includes('/assets/names/')) {
      packRequests.push({ url: r.url(), range: r.headers()['range'] });
    }
  });
  await openSettings(page);
  await nameBox(page).fill('  ZEYNEP ');
  await expect(packButton(page)).toBeVisible();
  // Yazmak istek atmaz.
  expect(packRequests).toEqual([]);
  // Klavyeyle.
  await packButton(page).press('Enter');
  await expect(saved(page)).toBeVisible();
  await expect(packButton(page)).toBeFocused();
  expect(packRequests).toEqual([
    { url: new URL(PACK, page.url()).href, range: undefined },
  ]);
  await play(page);
  expect(await playIntro(page)).toBe(2);

  // Serbest mod: 5. öğede ad + "bak!" (D-041).
  await openSettings(page);
  await page.getByRole('radio', { name: 'Sıradaki', exact: true }).check();
  const preloaded = page.waitForResponse((r) =>
    r.url().endsWith('/tr/common/look.mp3'),
  );
  await page.clock.install();
  await page.reload();
  await page.getByTestId('start-button').click();
  await (await preloaded).finished();
  const counts: number[] = [];
  for (let i = 0; i < 5; i++) {
    await page.clock.fastForward(20000);
    const before = await starts(page);
    await page.keyboard.press('a');
    await expect.poll(async () => (await starts(page)) - before).not.toBe(0);
    counts.push((await starts(page)) - before);
  }
  expect(counts[4]).toBeGreaterThanOrEqual(3);
  expect(packRequests).toHaveLength(1);
  expectSameOrigin(page, urls);
  expect(urls.filter((u) => /zeynep/i.test(u))).toEqual([]);
});

test('listede olmayan ad: düğme ve istek yok', async ({ page }) => {
  const urls = await setup(page);
  await openSettings(page);
  await nameBox(page).fill('Deniznaz Su');
  await expect(page.getByText('Bu ad için hazır ses yok.')).toBeVisible();
  await expect(packButton(page)).toHaveCount(0);
  expect(urls.filter((u) => u.includes('/assets/names/'))).toEqual([]);
});

test('çevrimdışı ya da bozuk paket: nazik hata, var olan kayıt kalır', async ({
  page,
  context,
}) => {
  await setup(page);
  await openSettings(page);
  await page.getByLabel('Ses dosyası seç').setInputFiles(FAKE_NAME);
  await expect(saved(page)).toBeVisible();
  await nameBox(page).fill('Zeynep');
  const failed = page.getByText('Hazır ses indirilemedi.');
  const stored = () =>
    page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          const open = indexedDB.open('minik-tuslar');
          open.onsuccess = () => {
            const get = open.result
              .transaction('recordings')
              .objectStore('recordings')
              .get(['learn.name', 'tr']);
            get.onsuccess = () =>
              resolve((get.result as { blob: Blob }).blob.size);
          };
        }),
    );
  const before = await stored();

  await context.setOffline(true);
  await packButton(page).click();
  await expect(failed).toBeVisible();
  expect(await stored()).toBe(before);

  await context.setOffline(false);
  await page.route(`**${PACK}`, (route) => route.fulfill({ body: 'bozuk' }));
  await packButton(page).click();
  await expect(failed).toBeVisible();
  expect(await stored()).toBe(before);
});
