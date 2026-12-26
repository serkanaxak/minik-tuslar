import { readFileSync } from 'node:fs';
import { devices, expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import sharp from 'sharp';

// Kendi adının harfi (F8-E). Yalnız uydurma ad kullanılır.
test.use({ serviceWorkers: 'block' });

const stage = (page: Page) => page.getByRole('main');
const item = (page: Page) => page.getByTestId('item');

/** 3 yaş, kırmızı; ad yazılır, sayfa yenilenir (ad cihazdan okunur). */
async function setup(
  page: Page,
  name: string,
  beforeReload?: () => Promise<void>,
) {
  await page.clock.install({ time: 0 });
  await page.goto('/');
  await page.getByTestId('settings-button').click();
  for (const radio of ['Öğrenme', 'kırmızı', '3 yaş']) {
    await page.getByRole('radio', { name: radio, exact: true }).click();
  }
  await page.getByLabel('Ad', { exact: true }).fill(name);
  await page.getByRole('button', { name: 'Bitti' }).click();
  await beforeReload?.();
  await page.reload();
  await page.getByTestId('start-button').click();
  await page.getByRole('button', { name: 'Atla' }).click();
}

/** Saati, anlatıcı susana dek ilerletir. */
async function finishSpeaking(page: Page) {
  await expect
    .poll(
      async () => {
        await page.clock.runFor(1000);
        return stage(page).getAttribute('data-speaking');
      },
      { intervals: [100], timeout: 30000 },
    )
    .toBe('false');
}

async function walkTo(
  page: Page,
  steps: readonly string[],
  press: () => Promise<void>,
) {
  for (const id of steps) {
    await press();
    await expect(item(page)).toHaveAttribute('data-step-id', id);
    await finishSpeaking(page);
  }
}

/** İlk sorusuz örnek (elma) ve ardından adın harfi. */
const TO_FIRST = ['intro', 'red-color', 'red-apple-name', 'red-apple-fact'];
/** Alt konunun sorusu cevapsız geçilir; son sorusuz örnek itfaiyedir. */
const UNIT_2 = ['red-strawberry-name', 'red-strawberry-fact', 'red-letter'];
const LAST_UNITS = [
  'red-tomato-name',
  'red-tomato-fact',
  'red-cherries-name',
  'red-cherries-fact',
  'red-firetruck-name',
  'red-firetruck-fact',
];

async function toOwnQuestion(
  page: Page,
  id: string,
  press: () => Promise<void>,
) {
  await walkTo(page, [...TO_FIRST, id], press);
}

/** İpucu parlaması ekranda gerçekten görünüyor mu (yalnız DOM'da değil). */
async function expectGlowVisible(page: Page) {
  const target = page.getByTestId('target-yes');
  await expect(target).toHaveCSS('opacity', '1');
  const glow = target.locator('.target-glow');
  await glow.evaluate((el) =>
    el.getAnimations().forEach((a) => {
      a.pause();
      a.currentTime = 800;
    }),
  );
  const box = (await target.boundingBox())!;
  const clip = {
    x: box.x - 24,
    y: box.y - 24,
    width: box.width + 48,
    height: box.height + 40,
  };
  const pixels = async () =>
    sharp(await page.screenshot({ clip }))
      .removeAlpha()
      .raw()
      .toBuffer();
  const lit = await pixels();
  await glow.evaluate((el) => (el.style.visibility = 'hidden'));
  const plain = await pixels();
  let changed = 0;
  for (let i = 0; i < lit.length; i += 3) {
    const diff = [0, 1, 2].map((c) => Math.abs(lit[i + c]! - plain[i + c]!));
    if (Math.max(...diff) >= 40) changed++;
  }
  expect(changed).toBeGreaterThan(1000);
}

test('ad yazılıysa harfi iki kez sorulur; doğru tuş karşılık getirir', async ({
  page,
}) => {
  await setup(page, 'Deniz');
  const key = () => page.keyboard.press('a');
  await toOwnQuestion(page, 'name-d', key);
  const targets = page.getByTestId('targets');
  await expect(targets).toHaveAttribute('data-mode', 'letter');
  await expect(targets).toHaveText('D');
  await expect(stage(page)).not.toContainText('Deniz');
  await page.keyboard.press('m');
  await expectGlowVisible(page);
  await page.keyboard.press('d');
  await expect(stage(page)).toHaveAttribute('data-line', 'name-yes');
  await finishSpeaking(page);

  await walkTo(page, UNIT_2, key);
  await page.clock.runFor(16000);
  await expect(stage(page)).toHaveAttribute('data-line', 'no-answer');
  await finishSpeaking(page);
  await walkTo(page, [...LAST_UNITS, 'name-d'], key);
  await page.keyboard.press('d');
  await expect(stage(page)).toHaveAttribute('data-line', 'name-yes');
});

// Önyükleme sırayla sürer; yarıda kesilen liste zamanlamaya göre değişir.
async function quiet(urls: Set<string>) {
  let seen = -1;
  await expect
    .poll(
      () => {
        const same = urls.size === seen;
        seen = urls.size;
        return same;
      },
      { intervals: [1000], timeout: 30_000 },
    )
    .toBe(true);
}

test('iki farklı adla ses istekleri aynı', async ({ browser, baseURL }) => {
  const asked: string[][] = [];
  for (const [name, id] of [
    ['Deniz', 'name-d'],
    ['Şule', 'name-s-cedilla'],
  ] as const) {
    const context = await browser.newContext({
      baseURL,
      serviceWorkers: 'block',
    });
    const page = await context.newPage();
    const urls = new Set<string>();
    page.on('request', (r) => {
      if (r.url().endsWith('.mp3')) urls.add(r.url());
    });
    await setup(page, name, () => quiet(urls));
    await toOwnQuestion(page, id, () => page.keyboard.press('a'));
    await quiet(urls);
    asked.push([...urls].sort());
    await context.close();
  }
  expect(asked[0]!.filter((u) => u.includes('/learn/name/'))).toHaveLength(30);
  expect(asked[1]).toEqual(asked[0]);
});

/** Harfler, K seçili; uydurma ad yazılır. */
async function setupLetters(
  page: Page,
  name: string,
  beforeReload?: () => Promise<void>,
) {
  await page.clock.install({ time: 0 });
  await page.goto('/');
  await page.getByTestId('settings-button').click();
  for (const radio of ['Öğrenme', 'Harfler', 'K']) {
    await page.getByRole('radio', { name: radio, exact: true }).click();
  }
  await expect(
    page.getByText('Çocuğun adını yazarsanız adının ilk harfi de oyuna'),
  ).toBeVisible();
  if (name) await page.getByLabel('Ad', { exact: true }).fill(name);
  await page.getByRole('button', { name: 'Bitti' }).click();
  await beforeReload?.();
  await page.reload();
  await page.getByTestId('start-button').click();
  await page.getByRole('button', { name: 'Atla' }).click();
}

const lettersContent = <T>(file: string) =>
  JSON.parse(
    readFileSync(new URL(`../../content/${file}`, import.meta.url), 'utf8'),
  ) as T;
type Sub = { id: string; steps: { id: string }[] };
const kIds = lettersContent<{ levels: { subtopics: Sub[] }[] }>(
  'learn-letters.json',
)
  .levels[0]!.subtopics.find((s) => s.id === 'k')!
  .steps.map((s) => s.id);
const mFirst = lettersContent<{ levels: { subtopics: Sub[] }[] }>(
  'learn-letters.json',
).levels[0]!.subtopics.find((s) => s.id === 'm')!.steps[0]!.id;
const cIds = lettersContent<{ sections: Sub[] }>('learn-own-letters.json')
  .sections.find((s) => s.id === 'c')!
  .steps.map((s) => s.id);

/** Giriş, K bölümü ve hareketi; soru cevaplanır, hareket yapılır. */
async function passK(page: Page, press: () => Promise<void>) {
  await walkTo(page, ['intro'], press);
  for (const id of kIds) {
    await press();
    await expect(item(page)).toHaveAttribute('data-step-id', id);
    await finishSpeaking(page);
    if (id.endsWith('question')) {
      await page.clock.runFor(16000);
      await finishSpeaking(page);
    }
  }
  await walkTo(page, ['letters-k-request'], press);
}

test('Harfler: adın harfi ikinci bölüm, sorusu o bölümde, kendi hareketi', async ({
  page,
}) => {
  await setupLetters(page, 'Cibi');
  const key = () => page.keyboard.press('m');
  await passK(page, key);
  await page.keyboard.press('ArrowDown');
  await finishSpeaking(page);
  await walkTo(page, cIds.slice(0, 3), key);
  await expect(item(page)).toHaveAttribute('data-step-id', cIds[2]!);
  await walkTo(page, ['name-c'], key);
  await expect(page.getByTestId('targets')).toHaveText('C');
  await expect(stage(page)).not.toContainText('Cibi');
  await page.keyboard.press('c');
  await expect(stage(page)).toHaveAttribute('data-line', 'name-yes');
  await finishSpeaking(page);
  await walkTo(page, [...cIds.slice(3, -1), 'name-c'], key);
  await page.keyboard.press('c');
  await finishSpeaking(page);
  await walkTo(page, [cIds.at(-1)!], key);
  await walkTo(page, ['colors-yellow-request'], key);
});

test('Harfler: ses ve görsel istekleri addaki harften bağımsız', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(240_000);
  const asked: string[][] = [];
  /** Havuz sırayla iner: yeniden açılıştan sonraki istek sırası da aynı */
  const orders: string[][] = [];
  // 19'dan biri, 9'dan biri, desteklenmeyen, ad yok
  for (const name of ['Cibi', 'Kiko', 'Qubi', '']) {
    const context = await browser.newContext({
      baseURL,
      serviceWorkers: 'block',
    });
    const page = await context.newPage();
    const urls: string[] = [];
    const seen = new Set<string>();
    page.on('request', (r) => {
      const path = new URL(r.url()).pathname;
      if (!/\.(mp3|svg)$/.test(path)) return;
      urls.push(path);
      seen.add(path);
    });
    // Yalnız yeniden açılıştan sonrası: tek önyükleme
    await setupLetters(page, name, async () => {
      await quiet(seen);
      urls.length = 0;
      seen.clear();
    });
    await quiet(seen);
    // Giriş, K ve sonraki bölüm M'ye dek oynanır; Cibi'de araya C girer.
    // Açık soru ve hareket üçüncü basışta geçilir.
    const key = () => page.keyboard.press('m');
    await walkTo(page, ['intro'], key);
    const played: string[] = [];
    for (let i = 0; i < 80 && played.at(-1) !== mFirst; i++) {
      await key();
      await finishSpeaking(page);
      played.push((await item(page).getAttribute('data-step-id'))!);
    }
    expect(played.at(-1)).toBe(mFirst);
    for (const id of cIds) expect(played.includes(id)).toBe(name === 'Cibi');
    await quiet(seen);
    // Yinelenen istek zamanlamadandır (yüklenmeden çalınan ses): küme
    asked.push([...seen].sort());
    orders.push(urls.filter((u) => u.includes('/own-letters/')));
    await context.close();
  }
  for (const list of asked.slice(1)) expect(list).toEqual(asked[0]);
  for (const list of orders.slice(1)) expect(list).toEqual(orders[0]);
  expect(asked[0]!.some((u) => u.includes('/own-letters/age3/f-'))).toBe(true);
  expect(asked[0]!.some((u) => u.endsWith('/learn/ring-buoy.svg'))).toBe(true);
});

test.describe('telefon', () => {
  const { viewport, hasTouch, isMobile, userAgent } = devices['Pixel 7'];
  test.use({ viewport, hasTouch, isMobile, userAgent });

  test('adın harfi bölümü: dokunarak gelir, harfi ekrandan seçilir', async ({
    page,
  }) => {
    await setupLetters(page, 'cibi');
    const tap = () => page.touchscreen.tap(40, 200);
    await passK(page, tap);
    await page.getByTestId('targets').getByRole('button').tap();
    await finishSpeaking(page);
    await walkTo(page, [...cIds.slice(0, 3), 'name-c'], tap);
    await expect(page.getByTestId('target-yes')).toHaveText('C');
  });

  test('iki büyük harf; öbürü ipucu, doğrusu karşılık getirir', async ({
    page,
  }) => {
    await setup(page, 'deniz');
    await toOwnQuestion(page, 'name-d', () => page.touchscreen.tap(40, 200));
    await expect(page.getByTestId('targets')).toHaveAttribute(
      'data-mode',
      'letterTouch',
    );
    await expect(page.getByTestId('target-no')).toHaveText('M');
    await page.getByTestId('target-no').tap();
    await expectGlowVisible(page);
    await page.getByTestId('target-yes').tap();
    await expect(stage(page)).toHaveAttribute('data-line', 'name-yes');
  });
});
