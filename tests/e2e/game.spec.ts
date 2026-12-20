import { expect, test } from '@playwright/test';
import { NO_LOCK, firstPlay, start } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: 0 });
  await page.goto('/');
  await expect(page.locator('main')).toBeVisible();
  await firstPlay(page, [NO_LOCK]);
});

/** En uzun dizi (kelime + 300 ms + doğal ses) bundan kısa (D-021, D-022). */
const AFTER_SEQUENCE_MS = 6000;

test('tuş: 1. öğe, hemen tuş: aynı öğe + baloncuk, ses bitince 2. öğe', async ({
  page,
}) => {
  const item = page.getByTestId('item');
  // Saati durdur: süreler yalnız runFor ile aksın, makine yükü etkilemesin.
  await page.clock.pauseAt(60_000);
  // Ses gerçek zamanda çözülür: dizi başlayınca kalma süresi de bellidir.
  await page.evaluate(() => {
    const log = { started: 0 };
    Object.assign(window, { sounds: log });
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (when = 0) {
      log.started++;
      start.call(this, when);
    };
  });
  await page.keyboard.press('a');
  await expect(item).toHaveAttribute('data-item-id', 'cow');
  // Kelime ve doğal ses.
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as unknown as { sounds: { started: number } }).sounds.started,
      ),
    )
    .toBe(2);
  await page.keyboard.press('b');
  await expect(item).toHaveAttribute('data-item-id', 'cow');
  await expect(page.getByTestId('bubble')).toHaveCount(1);
  // Bekleme (2 sn) doldu ama inek sesi sürüyor: öğe kalır (D-021).
  await page.clock.runFor(2000);
  await page.keyboard.press('c');
  await expect(item).toHaveAttribute('data-item-id', 'cow');
  await page.clock.runFor(AFTER_SEQUENCE_MS);
  await page.keyboard.press('d');
  await expect(item).toHaveAttribute('data-item-id', 'cat');
});

test('dokunma (pointer) aynı davranır', async ({ page }) => {
  const item = page.getByTestId('item');
  await page.clock.pauseAt(60_000);
  await page.mouse.click(100, 100);
  await expect(item).toHaveAttribute('data-item-id', 'cow');
  await page.mouse.click(120, 120);
  await expect(page.getByTestId('bubble')).toHaveCount(1);
  await page.clock.runFor(AFTER_SEQUENCE_MS);
  await page.mouse.click(100, 100);
  await expect(item).toHaveAttribute('data-item-id', 'cat');
});

test('öğe gösteriminde doğru ses dosyası aynı origin’den istenir', async ({
  page,
}) => {
  const reqs: string[] = [];
  page.on('request', (r) => {
    if (r.url().endsWith('.mp3')) reqs.push(new URL(r.url()).pathname);
  });
  await page.reload();
  await start(page);
  await page.keyboard.press('a');
  await expect(page.getByTestId('item')).toHaveAttribute('data-item-id', 'cow');
  await expect.poll(() => reqs).toContain('/assets/audio/tr/animals/cow.mp3');
});

test('dil "ikisi": TR ve EN sesi aynı origin’den istenir', async ({ page }) => {
  const reqs: string[] = [];
  page.on('request', (r) => {
    if (r.url().endsWith('.mp3')) reqs.push(new URL(r.url()).pathname);
  });
  // Çalınan her parçanın süresi ve başlangıcı kaydedilir.
  await page.addInitScript(() => {
    const log: { duration: number; when: number }[] = [];
    Object.assign(window, { played: log });
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (when = 0) {
      log.push({ duration: this.buffer!.duration, when });
      start.call(this, when);
    };
  });
  await page.reload();
  await start(page);
  const vp = page.viewportSize()!;
  await page.mouse.move(vp.width - 20, 20);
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
  await page.getByRole('radio', { name: 'İkisi', exact: true }).check();
  await page.getByRole('button', { name: 'Oyuna dön' }).click();

  // Köşeye basmak da öğe gösterip ses çalar: yalnız tuşun dizisi ölçülsün.
  await page.evaluate(() => {
    (window as unknown as { played: unknown[] }).played.length = 0;
  });
  await page.keyboard.press('a');
  await expect(page.getByTestId('item')).toHaveAttribute('data-item-id', 'cow');
  await expect.poll(() => reqs).toContain('/assets/audio/tr/animals/cow.mp3');
  await expect.poll(() => reqs).toContain('/assets/audio/en/animals/cow.mp3');
  await expect.poll(() => reqs).toContain('/assets/sfx/animals/cow.mp3');

  const played = () =>
    page.evaluate(
      () =>
        (window as unknown as { played: { duration: number; when: number }[] })
          .played,
    );
  await expect.poll(async () => (await played()).length).toBe(3);
  const [first, second, third] = await played();
  // Sıra TR, EN: süreler dosyalarla eşleşir ve EN, TR bitince 300 ms sonra.
  const [trSec, enSec] = await page.evaluate(async () => {
    const ctx = new AudioContext();
    return Promise.all(
      ['tr', 'en'].map(async (lang) => {
        const res = await fetch(`/assets/audio/${lang}/animals/cow.mp3`);
        return (await ctx.decodeAudioData(await res.arrayBuffer())).duration;
      }),
    );
  });
  expect(trSec).not.toBeCloseTo(enSec!, 2);
  expect(first!.duration).toBeCloseTo(trSec!, 2);
  expect(second!.duration).toBeCloseTo(enSec!, 2);
  expect(second!.when - first!.when).toBeCloseTo(first!.duration + 0.3, 2);
  // Doğal ses kelimelerden sonra.
  expect(third!.when - second!.when).toBeCloseTo(second!.duration + 0.3, 2);
});
