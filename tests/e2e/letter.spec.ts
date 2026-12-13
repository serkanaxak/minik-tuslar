import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { passSetup } from './helpers';

/** Köşeye 3 sn basıp ebeveyn ekranında seçer ve oyuna döner. */
async function setup(
  page: Page,
  choices: [role: 'checkbox' | 'radio', name: string][],
) {
  await page.clock.install({ time: 0 });
  await page.goto('/');
  // Saati durdur: süreler yalnız runFor ile aksın, makine yükü etkilemesin.
  await page.clock.pauseAt(60_000);
  await passSetup(page);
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
  for (const [role, name] of choices) {
    await page.getByRole(role, { name, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Oyuna dön' }).click();
}

/** En uzun bekleme (10 yuvarlak dahil) bundan kısa. */
const AFTER_SEQUENCE_MS = 15000;

test('harf modu: A harfli taşıt, 3 tuşu sayı 3 (üç yuvarlak)', async ({
  page,
}) => {
  const reqs: string[] = [];
  page.on('request', (r) => {
    if (r.url().endsWith('.mp3')) reqs.push(new URL(r.url()).pathname);
  });
  await setup(page, [
    ['checkbox', 'Taşıtlar'],
    ['checkbox', 'Hayvanlar'],
    ['radio', 'Harfe göre'],
    ['radio', 'İkisi'],
  ]);
  const item = page.getByTestId('item');
  await page.keyboard.press('a');
  await expect(item).toHaveAttribute('data-item-id', 'car');

  await page.clock.runFor(AFTER_SEQUENCE_MS);
  await page.keyboard.press('3');
  await expect(item).toHaveAttribute('data-item-id', 'three');
  // Yuvarlaklar bitmeden yeni öğe gelmez (bekleme 2 sn'yi aşar).
  await page.clock.runFor(2500);
  await page.keyboard.press('a');
  await expect(page.getByTestId('bubble')).toHaveCount(1);
  await expect(item).toHaveAttribute('data-item-id', 'three');
  const dots = page.getByTestId('dot');
  await expect(dots).toHaveCount(3);
  await expect(dots.last()).toHaveCSS('opacity', '1');
  await expect(dots.last()).toHaveCSS('animation-delay', '1.8s');
  await expect.poll(() => reqs).toContain('/assets/audio/tr/numbers/three.mp3');
  await expect.poll(() => reqs).toContain('/assets/audio/en/numbers/three.mp3');
});

test('harf modu, iki konu karışık: eşleşmeler konu konu döner', async ({
  page,
}) => {
  await setup(page, [
    ['checkbox', 'Taşıtlar'],
    ['radio', 'Harfe göre'],
  ]);
  const item = page.getByTestId('item');
  // Karışık listede A sırası "car" ile başlardı; harf araması konu konudur.
  for (const id of ['horse', 'lion', 'bee', 'car']) {
    await page.keyboard.press('a');
    await expect(item).toHaveAttribute('data-item-id', id);
    await page.clock.runFor(AFTER_SEQUENCE_MS);
  }
});

test('renk: ekran açık tona döner, ikinci gelişte nesne', async ({ page }) => {
  await setup(page, [
    ['checkbox', 'Renkler'],
    ['checkbox', 'Hayvanlar'],
    ['radio', 'Harfe göre'],
  ]);
  const item = page.getByTestId('item');
  const stage = page.locator('main');
  await expect(stage).toHaveCSS('background-color', 'rgb(253, 243, 231)');

  // T: turuncu (tek eşleşme).
  await page.keyboard.press('t');
  await expect(item).toHaveAttribute('data-item-id', 'orange');
  await expect(item).toHaveAttribute('src', /colors\/orange\.svg$/);
  await expect(stage).toHaveCSS('background-color', 'rgb(254, 232, 204)');
  await expect(stage).toHaveCSS('transition-duration', '0.7s');

  await page.clock.runFor(AFTER_SEQUENCE_MS);
  await page.keyboard.press('t');
  await expect(item).toHaveAttribute('src', /colors\/orange-object\.svg$/);
  await expect(stage).toHaveCSS('background-color', 'rgb(254, 232, 204)');
});

test('ok: hayvan sağa yürür, yeni öğe gelmez, ekranda kalır', async ({
  page,
}) => {
  await page.clock.install({ time: 0 });
  await page.goto('/');
  await page.clock.pauseAt(60_000);
  await passSetup(page);
  const item = page.getByTestId('item');

  // Öğe yokken ok ilk öğeyi getirir.
  await page.keyboard.press('ArrowRight');
  await expect(item).toHaveAttribute('data-item-id', 'cow');
  const x = async () => (await item.boundingBox())!.x;
  await expect.poll(x).toBeGreaterThan(0);
  const from = await x();

  await page.clock.runFor(AFTER_SEQUENCE_MS);
  await page.keyboard.press('ArrowRight');
  await expect.poll(x).toBeGreaterThan(from + 20);
  await expect(item).toHaveAttribute('data-item-id', 'cow');
  await expect(page.getByTestId('bubble')).toHaveCount(0);

  for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowRight');
  const width = page.viewportSize()!.width;
  await expect
    .poll(async () => {
      const box = (await item.boundingBox())!;
      return Math.round(box.x + box.width);
    })
    .toBe(width);

  // Yeni öğe ortadan başlar.
  await page.keyboard.press('a');
  await expect(item).toHaveAttribute('data-item-id', 'cat');
  await expect
    .poll(async () => {
      const box = (await item.boundingBox())!;
      return Math.round(box.x + box.width / 2);
    })
    .toBe(Math.round(width / 2));
});
