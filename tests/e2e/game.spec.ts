import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: 0 });
  await page.goto('/');
  await expect(page.locator('main')).toBeVisible();
  await page.getByTestId('start-button').click();
  await expect(page.getByTestId('start-screen')).toHaveCount(0);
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

test('öğe gösteriminde doğru ses dosyası aynı origin’den istenir', async ({
  page,
}) => {
  const reqs: string[] = [];
  page.on('request', (r) => {
    if (r.url().endsWith('.mp3')) reqs.push(new URL(r.url()).pathname);
  });
  await page.reload();
  await page.getByTestId('start-button').click();
  await page.keyboard.press('a');
  await expect(page.getByTestId('item')).toHaveAttribute('data-item-id', 'cow');
  await expect.poll(() => reqs).toContain('/assets/audio/tr/animals/cow.mp3');
});

test('dil "ikisi": TR ve EN sesi aynı origin’den istenir', async ({ page }) => {
  const reqs: string[] = [];
  page.on('request', (r) => {
    if (r.url().endsWith('.mp3')) reqs.push(new URL(r.url()).pathname);
  });
  await page.reload();
  await page.getByTestId('start-button').click();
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

  await page.keyboard.press('a');
  await expect(page.getByTestId('item')).toHaveAttribute('data-item-id', 'cow');
  await expect.poll(() => reqs).toContain('/assets/audio/tr/animals/cow.mp3');
  await expect.poll(() => reqs).toContain('/assets/audio/en/animals/cow.mp3');
});
