import { readFileSync } from 'node:fs';
import { devices, expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { storedSettings } from './helpers';

interface Sub {
  id: string;
  steps: { id: string }[];
}
const level = (
  JSON.parse(
    readFileSync(
      new URL('../../content/learn-colors.json', import.meta.url),
      'utf8',
    ),
  ) as { levels: { subtopics: Sub[] }[] }
).levels[0]!;
const stepIds = (id: string) =>
  level.subtopics.find((s) => s.id === id)!.steps.map((s) => s.id);

// İstekleri servis çalışanı değil sayfa yapsın (ağ denetimi ve ses engelleme).
test.use({ serviceWorkers: 'block' });

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: 0 });
});

const stage = (page: Page) => page.getByRole('main');
const item = (page: Page) => page.getByTestId('item');

/** Kurulum: Renkler → Öğrenme → alt konu → Oyna. */
async function setupLearn(page: Page, subtopic: string) {
  await page.goto('/');
  const next = page.getByRole('button', { name: 'İleri' });
  // Renkler seçili değilken mod kapalı (D-033).
  await next.click();
  await expect(page.getByRole('radio', { name: 'Öğrenme' })).toBeDisabled();
  await page.getByRole('button', { name: 'Geri' }).click();
  await page.getByRole('checkbox', { name: 'Renkler' }).check();
  await page.getByRole('checkbox', { name: 'Hayvanlar' }).uncheck();
  await next.click();
  await page.getByRole('radio', { name: 'Öğrenme' }).check();
  await next.click();
  await page.getByRole('radio', { name: subtopic, exact: true }).check();
  await expect(page.getByRole('radio', { name: '2 yaş' })).toBeChecked();
  await next.click();
  await page.getByRole('button', { name: 'Oyna', exact: true }).click();
  await expect(page.getByTestId('setup')).toHaveCount(0);
}

/** Saati, anlatıcı susana dek ilerletir (ses çözme gerçek zamanda sürer). */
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

/** Boş bir tuşla sıradaki adım; adım id'si beklenir. */
async function advance(page: Page, stepId: string) {
  await page.keyboard.press('a');
  await expect(item(page)).toHaveAttribute('data-step-id', stepId);
  await finishSpeaking(page);
}

/** Aradaki soruları cevapsız geçer (15 sn); sondaki soru açık kalır. */
async function walkTo(page: Page, ids: readonly string[]) {
  for (const [i, id] of ids.entries()) {
    await advance(page, id);
    if (id.endsWith('-question') && i < ids.length - 1) {
      await page.clock.runFor(16000);
      await expect(stage(page)).toHaveAttribute('data-line', 'no-answer');
      await finishSpeaking(page);
    }
  }
}

/** Köşeyi 3 sn basılı tut ve toplama sorusunu çöz. */
async function openParent(page: Page) {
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
}

const blockAudio = (page: Page) =>
  page.route('**/*.mp3', (route) => route.abort());

test('anlatıcı konuşurken baloncuk; şekil sorusu; istekler aynı origin', async ({
  page,
}) => {
  const urls: string[] = [];
  page.on('request', (r) => urls.push(r.url()));
  await setupLearn(page, 'sarı');

  await page.keyboard.press('a');
  await expect(item(page)).toHaveAttribute('data-step-id', 'intro');
  await page.clock.runFor(2100);
  await expect(stage(page)).toHaveAttribute('data-speaking', 'true');
  await page.keyboard.press('a');
  await expect(page.getByTestId('bubble')).toHaveCount(1);
  await expect(item(page)).toHaveAttribute('data-step-id', 'intro');
  await finishSpeaking(page);

  const ids = stepIds('yellow');
  const question = ids.indexOf('yellow-question');
  await walkTo(page, ids.slice(0, question));
  await page.keyboard.press('a');
  await expect(item(page)).toHaveAttribute('data-step-id', 'yellow-question');
  const targets = page.getByTestId('targets');
  await expect(targets).toHaveClass(/targets-waiting/);
  // Ses bitmeden cevap sayılmaz.
  await page.getByTestId('target-no').click();
  await expect(stage(page)).toHaveAttribute('data-line', 'yellow-question');
  await finishSpeaking(page);
  await expect(targets).not.toHaveClass(/targets-waiting/);
  await page.getByTestId('target-no').click();
  await expect(stage(page)).toHaveAttribute('data-line', 'yellow-question-no');

  const origin = new URL(page.url()).origin;
  expect(urls.filter((u) => new URL(u).origin !== origin)).toEqual([]);
  expect(urls.some((u) => u.includes('/assets/audio/tr/learn/'))).toBe(true);
  expect(urls.some((u) => u.includes('/assets/img/learn/'))).toBe(true);
});

test('tuş sorusu: Boşluk evet, Enter hayır; 15 sn cevapsız devam', async ({
  page,
}) => {
  await blockAudio(page);
  await setupLearn(page, 'yeşil');
  const ids = stepIds('green');
  const question = ids.indexOf('green-question');
  await walkTo(page, ['intro', ...ids.slice(0, question)]);
  await advance(page, 'green-question');
  await expect(page.getByTestId('targets')).toHaveAttribute(
    'data-mode',
    'keys',
  );
  await page.keyboard.press('Space');
  await expect(stage(page)).toHaveAttribute('data-line', 'green-question-yes');

  // Enter: aynı soruya yeni oyunda.
  await page.reload();
  await page.getByTestId('start-button').click();
  await walkTo(page, ['intro', ...ids.slice(0, question + 1)]);
  await page.keyboard.press('Enter');
  await expect(stage(page)).toHaveAttribute('data-line', 'green-question-no');

  await page.reload();
  await page.getByTestId('start-button').click();
  await walkTo(page, ['intro', ...ids.slice(0, question + 1)]);
  await page.clock.runFor(16000);
  await expect(stage(page)).toHaveAttribute('data-line', 'no-answer');
  await expect(item(page)).toHaveAttribute('data-step-id', 'green-question');
});

test('sarı bitince sıradaki renk (yeşil); "oyun bitsin" ile kapanış', async ({
  page,
}) => {
  test.setTimeout(90000);
  await blockAudio(page);
  await setupLearn(page, 'sarı');
  const ids = stepIds('yellow');
  await walkTo(page, ['intro', ...ids, stepIds('green')[0]!]);

  // Ayar formu: oyun bitsin.
  await openParent(page);
  await page.getByRole('radio', { name: 'Oyun bitsin' }).check();
  await expect
    .poll(() => storedSettings(page))
    .toMatchObject({ learn: { subtopic: 'yellow', onEnd: 'stop' } });
  await page.getByRole('button', { name: 'Oyuna dön' }).click();

  await walkTo(page, ['intro', ...ids, 'outro']);
  await expect(page.getByTestId('dim')).toBeVisible();
  for (let i = 0; i < 2; i++) {
    await page.keyboard.press('a');
    await page.clock.runFor(3000);
  }
  await expect(item(page)).toHaveAttribute('data-step-id', 'outro');

  // Bitirip yeniden başlatınca yeni oyun: seçili alt konu baştan.
  await openParent(page);
  await page.getByRole('button', { name: 'Oyunu bitir' }).click();
  await page.getByTestId('start-button').click();
  await expect(page.getByTestId('dim')).toHaveCount(0);
  await advance(page, 'intro');
});

test.describe('telefon', () => {
  const { viewport, hasTouch, isMobile, userAgent } = devices['Pixel 7'];
  test.use({ viewport, hasTouch, isMobile, userAgent });

  test('tuş sorusu şekille gelir; hedefler büyük ve görselle çakışmaz', async ({
    page,
  }) => {
    await blockAudio(page);
    await setupLearn(page, 'yeşil');
    const ids = stepIds('green');
    const tap = async (id: string) => {
      await page.touchscreen.tap(40, 200);
      await expect(item(page)).toHaveAttribute('data-step-id', id);
      await finishSpeaking(page);
    };
    for (const id of [
      'intro',
      ...ids.slice(0, ids.indexOf('green-question') + 1),
    ]) {
      await tap(id);
    }
    await expect(page.getByTestId('targets')).toHaveAttribute(
      'data-mode',
      'shapes',
    );
    // Tam ekranda görünüm boyutu değiştirilemez.
    await page.evaluate(() => document.exitFullscreen().catch(() => {}));
    for (const size of [
      { width: 360, height: 640 },
      { width: 844, height: 390 },
    ]) {
      await page.setViewportSize(size);
      const image = (await item(page).boundingBox())!;
      const yes = (await page.getByTestId('target-yes').boundingBox())!;
      const no = (await page.getByTestId('target-no').boundingBox())!;
      expect(Math.min(yes.width, yes.height, no.width)).toBeGreaterThanOrEqual(
        120,
      );
      expect(no.x - (yes.x + yes.width)).toBeGreaterThanOrEqual(48);
      expect(image.y + image.height).toBeLessThanOrEqual(yes.y);
      expect(yes.y + yes.height).toBeLessThanOrEqual(size.height);
    }
    await page.getByTestId('target-yes').tap();
    await expect(stage(page)).toHaveAttribute(
      'data-line',
      'green-question-yes',
    );
  });
});
