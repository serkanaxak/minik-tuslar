import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { NO_LOCK, start, storedCustomLevels, storedPassed } from './helpers';
import {
  AFTER_SEQUENCE_MS,
  finishLevel,
  item,
  key,
  openParent,
  playLevel,
  pressForItem,
  runUntil,
  setup,
  stage,
} from './levelHelpers';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

/** Açık ayar ekranında bir bölüm kurar, saklanmasını bekler; kimliği döner. */
async function addLevel(
  page: Page,
  name: string,
  topic: string,
  keys: string[],
  goal: number,
) {
  await button(page, 'Bölüm ekle').click();
  const form = page.getByRole('form', { name: 'Yeni bölüm' });
  await form.getByLabel('Bölümün adı').fill(name);
  await form.getByRole('radio', { name: topic }).check();
  for (const k of keys) {
    await form.getByRole('checkbox', { name: k, exact: true }).check();
  }
  await form.getByLabel('Geçmek için doğru basış').fill(String(goal));
  await button(page, 'Kaydet').click();
  await expect(form).toHaveCount(0);
  await expect(button(page, 'Bölüm ekle')).toBeFocused();
  await expect
    .poll(async () => (await storedCustomLevels(page)).map((l) => l.name))
    .toContain(name);
  return (await storedCustomLevels(page)).find((l) => l.name === name)!.id;
}

/** Sonuncu bölüm: yıldız gelir, gider; aynı bölüm yeniden başlar. */
async function repeatLevel(page: Page, id: string) {
  const star = page.getByTestId('star');
  await runUntil(page, async () => (await star.count()) > 0);
  await runUntil(page, async () => (await star.count()) === 0);
  await expect(stage(page)).toHaveAttribute('data-level', id);
  await expect(item(page)).toHaveCount(0);
}

test('kur, oyna, geç, baştan başla, sil', async ({ page }) => {
  await setup(page, [NO_LOCK]);
  await openParent(page);
  await expect(page.getByText('Henüz özel bölüm yok')).toBeVisible();
  const first = await addLevel(page, 'Harf', 'Hayvanlar', ['A'], 2);
  const second = await addLevel(page, 'Ok', 'Renkler', ['Yukarı ok'], 1);
  // Özel bölüm varken konu bölümden gelir: ayardaki konu gizli.
  await expect(page.getByRole('group', { name: 'Konu' })).toHaveCount(0);
  await button(page, 'Oyuna dön').click();

  await expect(stage(page)).toHaveAttribute('data-level', first);
  await expect(key(page, 'KeyA')).toHaveAttribute('data-target', 'true');
  // Hazır bölümün tuşu artık yanlış tuştur.
  await page.keyboard.press(' ');
  await expect(item(page)).toHaveCount(0);
  await playLevel(page, () => page.keyboard.press('a'), 2);
  await finishLevel(page, second);

  await expect(key(page, 'ArrowUp')).toHaveAttribute('data-target', 'true');
  await pressForItem(page, () => page.keyboard.press('ArrowUp'));
  // Yeni konu baştan: renklerin ilki.
  await expect(item(page)).toHaveAttribute('data-item-id', 'red');
  await expect.poll(() => storedPassed(page, second)).toBe(true);
  await repeatLevel(page, second);

  // Sonuncu yinelenir ve yenilemeden sonra da oradan sürer.
  await page.reload();
  await start(page);
  await expect(stage(page)).toHaveAttribute('data-level', second);

  await openParent(page);
  await button(page, 'Baştan başla').click();
  await expect.poll(() => storedPassed(page, first)).toBe(false);
  await expect.poll(() => storedPassed(page, second)).toBe(false);
  await button(page, 'Oyuna dön').click();
  await expect(stage(page)).toHaveAttribute('data-level', first);

  await playLevel(page, () => page.keyboard.press('a'), 2);
  await expect.poll(() => storedPassed(page, first)).toBe(true);
  await page.clock.runFor(AFTER_SEQUENCE_MS);
  await openParent(page);
  await button(page, 'Sil: Harf').click();
  await expect(button(page, 'Vazgeç')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(button(page, 'Sil: Harf')).toBeFocused();
  await page.keyboard.press('Enter');
  await button(page, 'Evet, sil').click();
  await expect(button(page, 'Bölüm ekle')).toBeFocused();
  await expect(
    page.getByRole('status').filter({ hasText: 'Bölüm silindi' }),
  ).toBeVisible();
  await expect.poll(() => storedPassed(page, first)).toBe(false);
  await expect
    .poll(async () => (await storedCustomLevels(page)).length)
    .toBe(1);

  // Sonuncu da silinince hazır bölümler döner.
  await button(page, 'Sil: Ok').click();
  await button(page, 'Evet, sil').click();
  await expect.poll(() => storedCustomLevels(page)).toEqual([]);
  await button(page, 'Oyuna dön').click();
  await expect(stage(page)).toHaveAttribute('data-level', 'b1');
});

test('form hataları alanında; düzenlenen bölüm oyunu takmaz', async ({
  page,
}) => {
  await setup(page, [NO_LOCK]);
  await openParent(page);
  await button(page, 'Bölüm ekle').click();
  const form = page.getByRole('form', { name: 'Yeni bölüm' });
  const name = form.getByLabel('Bölümün adı');
  const goal = form.getByLabel('Geçmek için doğru basış');
  await expect(name).toBeFocused();
  await goal.fill('0');
  await button(page, 'Kaydet').click();
  await expect(name).toBeFocused();
  await expect(name).toHaveAccessibleDescription('Bir ad yazın.');
  await expect(goal).toHaveAccessibleDescription(/1 ile 20 arasında/);
  await expect(form.getByRole('group', { name: 'Tuşlar' })).toContainText(
    'En az bir tuş seçin.',
  );
  expect(await storedCustomLevels(page)).toEqual([]);

  await name.fill('Dört');
  await goal.fill('3');
  for (const k of ['Boşluk tuşu', 'Enter tuşu', 'Ş', '7']) {
    await form.getByRole('checkbox', { name: k, exact: true }).check();
  }
  // Dört tuştan sonra yenisi seçilemez.
  await expect(
    form.getByRole('checkbox', { name: 'A', exact: true }),
  ).toBeDisabled();
  await name.press('Enter');
  await expect
    .poll(async () => (await storedCustomLevels(page)).length)
    .toBe(1);
  await button(page, 'Oyuna dön').click();
  const id = (await storedCustomLevels(page))[0]!.id;
  await expect(stage(page)).toHaveAttribute('data-level', id);
  await pressForItem(page, () => page.keyboard.press(' '));
  await page.clock.runFor(AFTER_SEQUENCE_MS);
  await pressForItem(page, () => page.keyboard.press('Enter'));
  await page.clock.runFor(AFTER_SEQUENCE_MS);

  // İki doğru basıştan sonra tek tuşa ve tek basışa indirilir.
  await openParent(page);
  await button(page, 'Düzenle: Dört').click();
  const edit = page.getByRole('form', { name: 'Bölümü düzenle' });
  for (const k of ['Boşluk tuşu', 'Enter tuşu', '7']) {
    await edit.getByRole('checkbox', { name: k, exact: true }).uncheck();
  }
  await edit.getByLabel('Geçmek için doğru basış').fill('1');
  await button(page, 'Kaydet').click();
  await expect(button(page, 'Düzenle: Dört')).toBeFocused();
  await expect
    .poll(async () => (await storedCustomLevels(page))[0]!.keys)
    .toEqual(['Semicolon']);
  await button(page, 'Oyuna dön').click();
  await expect(key(page, 'Semicolon')).toHaveAttribute('data-target', 'true');
  await pressForItem(page, () => page.keyboard.press('Semicolon'));
  await repeatLevel(page, id);
  await expect(key(page, 'Semicolon')).toHaveAttribute('data-target', 'true');
});

test.describe('dokunmatik', () => {
  test.use({
    viewport: { width: 375, height: 667 },
    hasTouch: true,
    isMobile: true,
  });

  test('en çok tuşlu bölüm: daireler ≥ 120 px, öğe ve rehber açıkta', async ({
    page,
  }) => {
    await setup(page);
    await openParent(page);
    const id = await addLevel(
      page,
      'Oklar',
      'Sayılar',
      ['Sol ok', 'Sağ ok', 'Yukarı ok', 'Aşağı ok'],
      4,
    );
    await button(page, 'Oyuna dön').click();
    await expect(stage(page)).toHaveAttribute('data-level', id);

    const circles = page.getByTestId('circles').getByRole('button');
    await expect(circles).toHaveCount(4);
    const tapTarget = () => page.locator('[data-target="true"]').tap();
    const box = (testId: string) =>
      page.getByTestId(testId).evaluate((el) => el.getBoundingClientRect());

    // En kalabalık görünüm: on yuvarlaklı sayıya dek gerekmez, ilk öğe yeter.
    await pressForItem(page, tapTarget);
    const grid = await box('circles');
    const all = await circles.evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().toJSON() as DOMRect),
    );
    for (const c of all) {
      expect(c.width).toBeGreaterThanOrEqual(120);
      expect(c.height).toBeGreaterThanOrEqual(120);
      expect(c.left).toBeGreaterThanOrEqual(0);
      expect(c.right).toBeLessThanOrEqual(375);
      expect(c.bottom).toBeLessThanOrEqual(667);
    }
    // 2×2
    expect(new Set(all.map((c) => Math.round(c.top))).size).toBe(2);
    for (const testId of ['item', 'guide']) {
      expect((await box(testId)).bottom).toBeLessThanOrEqual(grid.top);
    }
    expect((await box('item')).height).toBeGreaterThanOrEqual(100);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(375);
  });
});
