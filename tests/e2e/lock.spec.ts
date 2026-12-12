import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: 0 });
  await page.goto('/');
  await page.getByTestId('start-button').click();
  await expect(page.getByTestId('start-screen')).toHaveCount(0);
});

async function holdCorner(page: Page, ms: number) {
  const vp = page.viewportSize()!;
  await page.mouse.move(vp.width - 20, 20);
  await page.mouse.down();
  await page.clock.runFor(ms);
}

async function openQuestion(page: Page): Promise<number> {
  await holdCorner(page, 3000);
  await page.mouse.up();
  const dialog = page.getByTestId('lock-dialog');
  await expect(dialog).toBeVisible();
  const text = (await dialog.locator('label').innerText()).trim();
  const m = /(\d+) \+ (\d+)/.exec(text)!;
  return Number(m[1]) + Number(m[2]);
}

test('köşe 3 sn basılı: soru; doğru cevap: ebeveyn ekranı; Oyunu bitir: başlat ekranı', async ({
  page,
}) => {
  const sum = await openQuestion(page);
  await page.getByTestId('lock-answer').fill(String(sum));
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('parent-home')).toBeVisible();
  await page.getByRole('button', { name: 'Oyunu bitir' }).click();
  await expect(page.getByTestId('start-screen')).toBeVisible();
  await expect(page.getByTestId('exit-hint')).toBeVisible();
});

test('köşe işareti oyunda var ve hareketsiz; soru açıkken yok; ipucu oyunda yok', async ({
  page,
}) => {
  await expect(page.getByTestId('exit-hint')).toHaveCount(0);
  const dot = page.getByTestId('corner-dot');
  await expect(dot).toBeVisible();
  expect(await dot.evaluate((el) => getComputedStyle(el).animationName)).toBe(
    'none',
  );
  await openQuestion(page);
  await expect(dot).toHaveCount(0);
});

test('yanlış cevap sessizce oyuna döner; öğe durumu korunur', async ({
  page,
}) => {
  await page.keyboard.press('a');
  await expect(page.getByTestId('item')).toHaveAttribute('data-item-id', 'cow');
  const sum = await openQuestion(page);
  await page.getByTestId('lock-answer').fill(String(sum + 1));
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('lock-dialog')).toHaveCount(0);
  await expect(page.getByTestId('parent-home')).toHaveCount(0);
  await expect(page.getByTestId('item')).toHaveAttribute('data-item-id', 'cow');
});

test('soru açıkken girdi öğe göstermez; Oyuna dön sonrası oyun sürer', async ({
  page,
}) => {
  await page.keyboard.press('a');
  const sum = await openQuestion(page);
  await page.getByTestId('lock-answer').fill(String(sum));
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('parent-home')).toBeVisible();
  await page.keyboard.press('b');
  await expect(page.getByTestId('bubble')).toHaveCount(0);
  await page.getByRole('button', { name: 'Oyuna dön' }).click();
  await expect(page.getByTestId('item')).toHaveAttribute('data-item-id', 'cow');
  await page.clock.runFor(2000);
  await page.keyboard.press('c');
  await expect(page.getByTestId('item')).toHaveAttribute('data-item-id', 'cat');
});

test('20 sn işlemsiz: oyuna döner', async ({ page }) => {
  await openQuestion(page);
  await page.clock.runFor(20000);
  await expect(page.getByTestId('lock-dialog')).toHaveCount(0);
});

test('köşe 3 sn dolmadan bırakılırsa soru açılmaz', async ({ page }) => {
  // Saati durdur: gerçek zaman akışı 1 ms'lik sınırı kaydırmasın.
  await page.clock.pauseAt(60000);
  await holdCorner(page, 2999);
  await page.mouse.up();
  await page.clock.runFor(1000);
  await expect(page.getByTestId('lock-dialog')).toHaveCount(0);
});

test('Tab/Backspace/Space/F5 engellenir; sağ tık menüsü engelli', async ({
  page,
}) => {
  const prevented = await page.evaluate(() => {
    const out: Record<string, boolean> = {};
    for (const key of ['Tab', 'Backspace', ' ', 'ArrowDown', 'F5']) {
      const ev = new KeyboardEvent('keydown', {
        key,
        cancelable: true,
        bubbles: true,
      });
      window.dispatchEvent(ev);
      out[key] = ev.defaultPrevented;
    }
    const ctx = new MouseEvent('contextmenu', {
      cancelable: true,
      bubbles: true,
    });
    document.querySelector('main')!.dispatchEvent(ctx);
    out.contextmenu = ctx.defaultPrevented;
    return out;
  });
  expect(prevented).toEqual({
    Tab: true,
    Backspace: true,
    ' ': true,
    ArrowDown: true,
    F5: true,
    contextmenu: true,
  });
});
