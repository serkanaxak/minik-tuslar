import { readFileSync } from 'node:fs';
import { devices, expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import sharp from 'sharp';
import { NO_LOCK, firstPlay, storedSettings } from './helpers';
import type { Choice } from './helpers';

interface Sub {
  id: string;
  steps: { id: string }[];
}
const content = (topic: string) =>
  (
    JSON.parse(
      readFileSync(
        new URL(`../../content/learn-${topic}.json`, import.meta.url),
        'utf8',
      ),
    ) as { levels: { subtopics: Sub[] }[] }
  ).levels[0]!;
const stepIds = (id: string, topic = 'colors') =>
  content(topic)
    .subtopics.find((s) => s.id === id)!
    .steps.map((s) => s.id);

// İstekleri servis çalışanı değil sayfa yapsın (ağ denetimi ve ses engelleme).
test.use({ serviceWorkers: 'block' });

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: 0 });
});

const NO_MOVES: Choice = ['checkbox', 'Hareket adımları'];

const stage = (page: Page) => page.getByRole('main');
const item = (page: Page) => page.getByTestId('item');

/** Ayarlar: Öğrenme → (konu) → alt konu → Bitti; sonra ilk oyun. */
async function setupLearn(
  page: Page,
  subtopic: string,
  topic: { label: string; id: string } = { label: 'Renkler', id: 'colors' },
  extra: Choice[] = [],
) {
  await page.goto('/');
  await firstPlay(page, [
    ['radio', 'Öğrenme'],
    ...(topic.id === 'colors' ? [] : ([['radio', topic.label]] as Choice[])),
    ['radio', subtopic],
    ...extra,
  ]);
  expect(await storedSettings(page)).toMatchObject({
    mode: 'learn',
    learn: { topic: topic.id, age: 2 },
  });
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

/**
 * İpucu parlaması gerçekten görünüyor mu: tepe anında durdurulup parlamalı ve
 * parlamasız ekran karşılaştırılır (öğenin var olması yetmez: kart örtebilir).
 */
async function expectGlowVisible(page: Page) {
  const target = page.getByTestId('target-yes');
  // Soluk hâlden dönüş (CSS geçişi) bitmeden ölçülmez.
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
  await glow.evaluate((el) => (el.style.visibility = ''));
  let changed = 0;
  for (let i = 0; i < lit.length; i += 3) {
    const diff = [0, 1, 2].map((c) => Math.abs(lit[i + c]! - plain[i + c]!));
    if (Math.max(...diff) >= 40) changed++;
  }
  expect(changed).toBeGreaterThan(1000);
}

const blockAudio = (page: Page) =>
  page.route('**/*.mp3', (route) => route.abort());

test('anlatıcı konuşurken baloncuk; şekil sorusu; istekler aynı origin', async ({
  page,
}) => {
  const urls: string[] = [];
  page.on('request', (r) => urls.push(r.url()));
  await setupLearn(page, 'turuncu');
  // Gerçek zaman akarsa anlatım ya da baloncuk yük altında bitebilir.
  await page.clock.pauseAt(60_000);

  await page.keyboard.press('a');
  await expect(item(page)).toHaveAttribute('data-step-id', 'intro');
  await page.clock.runFor(2100);
  await expect(stage(page)).toHaveAttribute('data-speaking', 'true');
  await page.keyboard.press('a');
  await expect(page.getByTestId('bubble')).toHaveCount(1);
  await expect(item(page)).toHaveAttribute('data-step-id', 'intro');
  await finishSpeaking(page);

  const ids = stepIds('orange');
  const question = ids.indexOf('orange-question');
  await walkTo(page, ids.slice(0, question));
  await page.keyboard.press('a');
  await expect(item(page)).toHaveAttribute('data-step-id', 'orange-question');
  const targets = page.getByTestId('targets');
  await expect(targets).toHaveClass(/targets-waiting/);
  // Şekil sorusunda imleç kilidi kalmaz: hedef fareyle tıklanabilmeli.
  await expect
    .poll(() => page.evaluate(() => document.pointerLockElement === null))
    .toBe(true);
  // Ses bitmeden cevap sayılmaz.
  await page.getByTestId('target-no').click();
  await expect(stage(page)).toHaveAttribute('data-line', 'orange-question');
  await finishSpeaking(page);
  await expect(targets).not.toHaveClass(/targets-waiting/);
  await page.getByTestId('target-no').click();
  await expect(stage(page)).toHaveAttribute('data-line', 'orange-question-no');

  const origin = new URL(page.url()).origin;
  expect(urls.filter((u) => new URL(u).origin !== origin)).toEqual([]);
  expect(urls.some((u) => u.includes('/assets/audio/tr/learn/'))).toBe(true);
  expect(urls.some((u) => u.includes('/assets/img/learn/'))).toBe(true);
});

test('şekil sorusunda büyük imleç: yalnız uç seçer, soru bitince yerel imleç', async ({
  page,
}) => {
  await blockAudio(page);
  await setupLearn(page, 'turuncu');
  const cursor = page.getByTestId('big-cursor');
  const nativeCursor = () =>
    stage(page).evaluate((el) => getComputedStyle(el).cursor);
  const ids = stepIds('orange');
  const question = ids.indexOf('orange-question');
  await walkTo(page, ['intro', ...ids.slice(0, question)]);
  // Sorusuz adımda fare oynasa da büyük imleç yok.
  await page.mouse.move(300, 300);
  await expect(cursor).toBeHidden();
  await advance(page, 'orange-question');
  await expect
    .poll(() => page.evaluate(() => document.pointerLockElement === null))
    .toBe(true);

  const yes = (await page.getByTestId('target-yes').boundingBox())!;
  const tip = { x: yes.x - 10, y: yes.y + 20 };
  await page.mouse.move(tip.x, tip.y);
  await expect(cursor).toBeVisible();
  expect(await nativeCursor()).toBe('none');
  const box = (await cursor.boundingBox())!;
  // 2 yaş: 10 × 24 px; uç viewBox'ta %8 içeride.
  expect(box.width).toBeCloseTo(240, 0);
  expect(Math.abs(box.x + box.width * 0.08 - tip.x)).toBeLessThanOrEqual(2);
  expect(Math.abs(box.y + box.height * 0.08 - tip.y)).toBeLessThanOrEqual(2);

  // Gövde hedefin üstünde, uç dışında: cevap sayılmaz.
  expect(box.x + box.width / 2).toBeGreaterThan(yes.x);
  await page.mouse.click(tip.x, tip.y);
  await expect(stage(page)).toHaveAttribute('data-line', 'orange-question');

  await openParent(page);
  await expect(cursor).toBeHidden();
  await page.getByRole('button', { name: 'Oyuna dön' }).click();
  await finishSpeaking(page);

  await page.mouse.move(yes.x + 5, yes.y + yes.height / 2);
  await expect(cursor).toBeVisible();
  await page.mouse.down();
  await page.mouse.up();
  await expect(stage(page)).toHaveAttribute('data-line', 'orange-question-yes');
  await expect(cursor).toBeHidden();
  expect(await nativeCursor()).not.toBe('none');

  // 1280×800: hedef eski boyun (22vmin = 176 px) iki katı.
  await page.evaluate(() => document.exitFullscreen().catch(() => {}));
  await page.setViewportSize({ width: 1280, height: 800 });
  expect(
    (await page.getByTestId('target-yes').boundingBox())!.width,
  ).toBeCloseTo(352, 0);
});

test('tuş sorusu: Boşluk evet, Enter hayır; 15 sn cevapsız devam', async ({
  page,
}) => {
  await blockAudio(page);
  await setupLearn(page, 'sarı');
  const ids = stepIds('yellow');
  const question = ids.indexOf('yellow-question');
  await walkTo(page, ['intro', ...ids.slice(0, question)]);
  await advance(page, 'yellow-question');
  await expect(page.getByTestId('targets')).toHaveAttribute(
    'data-mode',
    'keys',
  );
  await page.mouse.move(300, 300);
  await expect(page.getByTestId('big-cursor')).toBeHidden();
  // Masaüstünde hedefler eskisinin (22vmin) iki katı (44vmin).
  const target = (await page.locator('.target').first().boundingBox())!;
  expect(target.width).toBeCloseTo(page.viewportSize()!.height * 0.44, 0);
  await page.keyboard.press('Space');
  await expect(stage(page)).toHaveAttribute('data-line', 'yellow-question-yes');

  // Enter: aynı soruya yeni oyunda.
  await page.reload();
  await page.getByTestId('start-button').click();
  await walkTo(page, ['intro', ...ids.slice(0, question + 1)]);
  await page.keyboard.press('Enter');
  await expect(stage(page)).toHaveAttribute('data-line', 'yellow-question-no');

  await page.reload();
  await page.getByTestId('start-button').click();
  await walkTo(page, ['intro', ...ids.slice(0, question + 1)]);
  await page.clock.runFor(16000);
  await expect(stage(page)).toHaveAttribute('data-line', 'no-answer');
  await expect(item(page)).toHaveAttribute('data-step-id', 'yellow-question');
});

test('yarı sorusu: sol yarıdan evet, sağ yarıdan hayır, Boşluk ipucu', async ({
  page,
}) => {
  await blockAudio(page);
  await setupLearn(page, 'yeşil');
  const ids = stepIds('green');
  const upTo = ids.slice(0, ids.indexOf('green-question') + 1);
  await walkTo(page, ['intro', ...upTo]);
  const targets = page.getByTestId('targets');
  await expect(targets).toHaveAttribute('data-mode', 'halves');
  await expect(page.getByTestId('target-yes').locator('img')).toHaveAttribute(
    'src',
    /keys-left\.svg/,
  );
  await expect(page.getByTestId('target-no').locator('img')).toHaveAttribute(
    'src',
    /keys-right\.svg/,
  );
  await page.keyboard.press('Space');
  await expect(page.getByTestId('bubble')).not.toHaveCount(0);
  await expect(page.locator('.target-glow')).toHaveCount(2);
  await expect(stage(page)).toHaveAttribute('data-line', 'green-question');
  await page.keyboard.press('g');
  await expect(stage(page)).toHaveAttribute('data-line', 'green-question-yes');

  await page.reload();
  await page.getByTestId('start-button').click();
  await walkTo(page, ['intro', ...upTo]);
  await page.keyboard.press('h');
  await expect(stage(page)).toHaveAttribute('data-line', 'green-question-no');
});

test('üçgen sorusu: hedefler söylenirken sırayla belirir, fareyle cevap', async ({
  page,
}) => {
  await setupLearn(page, 'mavi');
  const ids = stepIds('blue');
  await walkTo(page, ['intro', ...ids.slice(0, ids.indexOf('blue-question'))]);
  // Belirginleşen hedeflerin sırası.
  await page.evaluate(() => {
    const seen: string[] = [];
    Object.assign(window, { cued: seen });
    new MutationObserver(() => {
      const id =
        document.querySelector<HTMLElement>('.target-cued')?.dataset.testid;
      if (id && seen.at(-1) !== id) seen.push(id);
    }).observe(document.body, {
      subtree: true,
      childList: true,
      attributeFilter: ['class'],
    });
  });
  await advance(page, 'blue-question');
  expect(
    await page.evaluate(() => (window as unknown as { cued: string[] }).cued),
  ).toEqual(['target-yes', 'target-no']);
  await expect(page.locator('.target-cued')).toHaveCount(0);
  await expect(page.getByTestId('targets')).toHaveAttribute(
    'data-mode',
    'triangle',
  );
  const yes = page.getByTestId('target-yes');
  await expect(yes.locator('img')).toHaveAttribute('src', /answer-triangle/);
  const box = (await yes.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.getByTestId('big-cursor')).toBeVisible();
  await page.mouse.down();
  await page.mouse.up();
  await expect(stage(page)).toHaveAttribute('data-line', 'blue-question-yes');
});

test('sarı bitince sıradaki renk (yeşil); "oyun bitsin" ile kapanış', async ({
  page,
}) => {
  test.setTimeout(90000);
  await blockAudio(page);
  await setupLearn(page, 'sarı', undefined, [NO_LOCK, NO_MOVES]);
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

test('sayılar: sayı adımında görsel sayı kadar çizilir (count)', async ({
  page,
}) => {
  await blockAudio(page);
  await setupLearn(page, 'üç', { label: 'Sayılar', id: 'numbers' });
  const ids = stepIds('three', 'numbers');
  await walkTo(page, ['intro', ids[0]!]);
  // Konu adımı tek rakam görseli
  await expect(page.getByTestId('count-image')).toHaveCount(0);
  await expect(item(page)).toHaveAttribute('src', /numbers\/three\.svg/);
  await advance(page, ids[1]!);
  await expect(page.getByTestId('count-image')).toHaveCount(3);
  await expect(item(page)).toHaveAttribute('data-step-id', ids[1]!);
  await advance(page, ids[2]!);
  await expect(page.getByTestId('count-image')).toHaveCount(3);
});

test('hayvanlar: grup etiketi ayarlarda görünür, seçilen grup oynar', async ({
  page,
}) => {
  await blockAudio(page);
  await page.goto('/');
  await page.getByTestId('settings-button').click();
  await page.getByRole('radio', { name: 'Öğrenme', exact: true }).click();
  await page.getByRole('radio', { name: 'Hayvanlar', exact: true }).click();
  for (const label of [
    'Çiftlik hayvanları',
    'Evdeki hayvanlar',
    'Doğadaki hayvanlar',
    'Sudaki hayvanlar',
    'Uzaktaki hayvanlar',
    'Minik hayvanlar',
  ]) {
    await expect(
      page.getByRole('radio', { name: label, exact: true }),
    ).toBeVisible();
  }
  // Grup id'si (water) ekranda yok; etiket var.
  await expect(page.getByRole('radio', { name: 'water' })).toHaveCount(0);
  await page.getByRole('radio', { name: 'Sudaki hayvanlar' }).click();
  await page.getByRole('button', { name: 'Bitti' }).click();
  await page.getByTestId('start-button').click();
  await page.getByRole('button', { name: 'Atla' }).click();
  expect(await storedSettings(page)).toMatchObject({
    learn: { topic: 'animals', subtopic: 'water' },
  });
  const ids = stepIds('water', 'animals');
  await walkTo(page, ['intro', ids[0]!]);
  // D-047: grup tanıtımında öğeler bir arada, ekrana sığar.
  const pictures = page.getByTestId('group-image');
  await expect(pictures).toHaveCount(7);
  await page.evaluate(() => document.exitFullscreen().catch(() => {}));
  for (const size of [
    { width: 360, height: 640 },
    { width: 844, height: 390 },
  ]) {
    await page.setViewportSize(size);
    for (const picture of await pictures.all()) {
      await expect(picture).toBeInViewport({ ratio: 1 });
    }
  }
  await advance(page, ids[1]!);
  await expect(pictures).toHaveCount(0);
});

const VEHICLES = { label: 'Taşıtlar', id: 'vehicles' };
const STOP: Choice = ['radio', 'Oyun bitsin'];
const request = 'vehicles-rail-request';

test('taşıtta tren: Boşluk kapanışı söyler; yapılmazsa 15 sn sonra sürer', async ({
  page,
}) => {
  test.setTimeout(90000);
  await blockAudio(page);
  await setupLearn(page, 'Raylarda gidenler', VEHICLES, [STOP]);
  const ids = stepIds('rail', 'vehicles');
  await walkTo(page, ['intro', ...ids, request]);
  await expect(item(page)).toHaveAttribute('src', /train\.svg/);
  const targets = page.getByTestId('targets');
  await expect(targets).toHaveAttribute('data-mode', 'move-space');
  await expect(targets.locator('img')).toHaveAttribute('src', /key-space\.svg/);
  await expect(targets.getByRole('button')).toHaveCount(0);
  await page.keyboard.press('ArrowUp');
  await expect(stage(page)).toHaveAttribute('data-line', request);
  await page.keyboard.press('Space');
  await expect(stage(page)).toHaveAttribute('data-line', 'vehicles-rail-done');
  await expect(item(page)).toHaveClass(/item-march/);
  // Tamamlandıktan sonra kendiliğinden ilerlemez.
  await finishSpeaking(page);
  await page.clock.runFor(20000);
  await expect(item(page)).toHaveAttribute('data-step-id', request);
  await page.keyboard.press('Space');
  await expect(item(page)).toHaveAttribute('data-step-id', 'outro');

  // Yapılmazsa: aynı oyunda yeniden, 15 sn sonra yorumsuz kapanış.
  await page.reload();
  await page.getByTestId('start-button').click();
  await walkTo(page, ['intro', ...ids, request]);
  await page.clock.runFor(16000);
  await expect(item(page)).toHaveAttribute('data-step-id', 'outro');
});

test('basılı Boşluk hareketi tamamlamaz; azaltılmış harekette oynamaz', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await blockAudio(page);
  await setupLearn(page, 'Raylarda gidenler', VEHICLES, [STOP]);
  await walkTo(page, ['intro', ...stepIds('rail', 'vehicles')]);
  await page.keyboard.press('a');
  await expect(item(page)).toHaveAttribute('data-step-id', request);
  // Konuşurken basılıp bırakılmayan tuş, sonradan yalnız yinelenir.
  await page.keyboard.down('Space');
  await finishSpeaking(page);
  await page.keyboard.down('Space');
  await expect(stage(page)).toHaveAttribute('data-line', request);
  await page.keyboard.up('Space');
  await page.keyboard.press('Space');
  await expect(stage(page)).toHaveAttribute('data-line', 'vehicles-rail-done');
  await expect(item(page)).toHaveCSS('animation-name', 'none');
});

test('taşıtta vinç: yukarı ok; Boşluk tamamlamaz', async ({ page }) => {
  test.setTimeout(90000);
  await blockAudio(page);
  await setupLearn(page, 'İş araçları', VEHICLES, [STOP]);
  await walkTo(page, [
    'intro',
    ...stepIds('work', 'vehicles'),
    'vehicles-work-request',
  ]);
  await expect(item(page)).toHaveAttribute('src', /crane\.svg/);
  const targets = page.getByTestId('targets');
  await expect(targets).toHaveAttribute('data-mode', 'arrow-up');
  await expect(targets.locator('img')).toHaveAttribute('src', /key-up\.svg/);
  await page.keyboard.press('Space');
  await expect(stage(page)).toHaveAttribute(
    'data-line',
    'vehicles-work-request',
  );
  await page.keyboard.press('ArrowUp');
  await expect(stage(page)).toHaveAttribute('data-line', 'vehicles-work-done');
  await expect(item(page)).toHaveClass(/item-up/);
});

test('hareket ayardan kapatılınca hiç gelmez', async ({ page }) => {
  await blockAudio(page);
  await setupLearn(page, 'sarı', undefined, [NO_MOVES]);
  expect(await storedSettings(page)).toMatchObject({
    learn: { moves: false },
  });
  await walkTo(page, ['intro', ...stepIds('yellow'), stepIds('green')[0]!]);
});

/** 3 yaş: aynı satırlar, sorunun yerinde harf sorusu (F8-B). */
const letterSteps = (color: string) => {
  const ids = stepIds(color);
  return ids.slice(0, ids.indexOf(`${color}-question`));
};
const AGE_3: Choice = ['radio', '3 yaş'];

async function setupLetters(page: Page, label: string) {
  await page.goto('/');
  await firstPlay(page, [['radio', 'Öğrenme'], ['radio', label], AGE_3]);
  expect(await storedSettings(page)).toMatchObject({ learn: { age: 3 } });
}

test('3 yaş: başka tuş yalnız ipucu, ABD klavyesinde C "Ç" sorusunu geçer', async ({
  page,
}) => {
  await blockAudio(page);
  await setupLetters(page, 'kırmızı');
  await walkTo(page, ['intro', ...letterSteps('red'), 'red-letter']);
  const targets = page.getByTestId('targets');
  await expect(targets).toHaveAttribute('data-mode', 'letter');
  await expect(targets).toHaveText('Ç');
  await expect(targets.getByRole('button')).toHaveCount(0);

  await page.keyboard.press('m');
  await expectGlowVisible(page);
  await expect(stage(page)).toHaveAttribute('data-line', 'red-letter');
  await page.keyboard.press('c');
  await expect(stage(page)).toHaveAttribute('data-line', 'red-letter-yes');
});

const LETTERS = 'Harfler nasıl söylensin?';

const letterIds = (id: string) =>
  (
    JSON.parse(
      readFileSync(
        new URL('../../content/learn-letters.json', import.meta.url),
        'utf8',
      ),
    ) as { levels: { subtopics: Sub[] }[] }
  ).levels[0]!.subtopics.find((s) => s.id === id)!.steps.map((s) => s.id);

/** Ayarlar: Öğrenme → Harfler → harf; konu yalnız 3 yaşta. */
async function setupAlphabet(page: Page, letter: string) {
  await page.goto('/');
  await firstPlay(page, [
    ['radio', 'Öğrenme'],
    ['radio', 'Harfler'],
    ['radio', letter],
  ]);
  expect(await storedSettings(page)).toMatchObject({
    learn: {
      topic: 'letters',
      age: 3,
      subtopic: letter === 'Ö' ? 'oe' : letter.toLowerCase(),
    },
  });
}

/** Yazıyla çizilen harf gerçekten görünüyor mu: koyu pikselleri sayılır. */
async function expectLetterVisible(page: Page, letter: string) {
  await expect(item(page)).toHaveText(letter);
  // Giriş canlandırması bitmeden ölçülmez.
  await item(page).evaluate((el) =>
    el.getAnimations().forEach((a) => a.finish()),
  );
  const { data, info } = await sharp(await item(page).screenshot())
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const dark = data.filter((v) => v < 100).length;
  expect(dark).toBeGreaterThan(info.width * info.height * 0.03);
}

test('Harfler: tanıtımdan özete, sonra sıradaki harf; örnekler tek tek', async ({
  page,
}) => {
  await blockAudio(page);
  await setupAlphabet(page, 'B');
  await advance(page, 'intro');
  await expectLetterVisible(page, 'A');
  await advance(page, 'b-subject');
  await expectLetterVisible(page, 'B');
  await expect(page.getByTestId('group-image')).toHaveCount(0);

  const ids = letterIds('b');
  const at = ids.indexOf('b-question');
  await walkTo(page, ids.slice(1, at + 1));
  const targets = page.getByTestId('targets');
  await expect(targets).toHaveAttribute('data-mode', 'letter');
  await expect(targets).toHaveText('B');
  await page.keyboard.press('m');
  await expectGlowVisible(page);
  await page.keyboard.press('b');
  await expect(stage(page)).toHaveAttribute('data-line', 'b-question-yes');
  await finishSpeaking(page);

  await walkTo(page, ids.slice(at + 1));
  await expectLetterVisible(page, 'B');
  // Bölümün ardından hareket adımı, sonra sıradaki harf (T)
  await advance(page, 'letters-b-request');
  await page.keyboard.press('ArrowUp');
  await finishSpeaking(page);
  await advance(page, 't-subject');
  await expectLetterVisible(page, 'T');
});

test('Harfler: okunuş ayarı hazır ve yeni sesin dosyasını değiştirir', async ({
  page,
}) => {
  const urls: string[] = [];
  page.on('request', (r) => urls.push(r.url()));
  await blockAudio(page);
  await page.goto('/');
  await page.getByTestId('settings-button').click();
  await page.getByRole('radio', { name: 'Öğrenme', exact: true }).click();
  await page.getByRole('radio', { name: 'Harfler', exact: true }).click();
  await expect(page.getByRole('radio', { name: '3 yaş' })).toBeChecked();
  await expect(page.getByRole('radio', { name: '2 yaş' })).toHaveCount(0);
  await page.getByRole('radio', { name: 'B', exact: true }).click();
  const asked = (file: string) =>
    urls.some((u) => u.endsWith(`/learn/${file}`));
  await expect.poll(() => asked('animals/age3/water-letter.mp3')).toBe(true);
  expect(asked('animals/age3/water-letter-sound.mp3')).toBe(false);
  await page.getByRole('radio', { name: 'Kısa sesiyle (b, k)' }).click();
  await expect
    .poll(() => asked('animals/age3/water-letter-sound.mp3'))
    .toBe(true);
  await expect.poll(() => asked('letters/age3/b-recap-sound.mp3')).toBe(true);
});

test('harf okunuşu ayarı istenen ses dosyasını değiştirir; 2 yaşta yok', async ({
  page,
}) => {
  const urls: string[] = [];
  page.on('request', (r) => urls.push(r.url()));
  await blockAudio(page);
  await page.goto('/');
  await page.getByTestId('settings-button').click();
  await page.getByRole('radio', { name: 'Öğrenme', exact: true }).click();
  await page.getByRole('radio', { name: 'kırmızı', exact: true }).click();
  const group = page.getByRole('group', { name: LETTERS });
  await expect(group).toHaveCount(0);
  await page.getByRole('radio', { name: '3 yaş' }).click();
  await expect(
    group.getByRole('radio', { name: 'Adıyla (be, ke)' }),
  ).toBeChecked();
  const asked = (file: string) => urls.some((u) => u.endsWith(`/age3/${file}`));
  await expect.poll(() => asked('red-letter.mp3')).toBe(true);
  expect(asked('red-letter-sound.mp3')).toBe(false);
  await group.getByRole('radio', { name: 'Kısa sesiyle (b, k)' }).click();
  await expect.poll(() => asked('red-letter-sound.mp3')).toBe(true);
});

test.describe('telefon, 3 yaş', () => {
  const { viewport, hasTouch, isMobile, userAgent } = devices['Pixel 7'];
  test.use({ viewport, hasTouch, isMobile, userAgent });

  test('iki büyük harf sığar; öbürü ipucu, doğrusu karşılık getirir', async ({
    page,
  }) => {
    await blockAudio(page);
    await setupLetters(page, 'kırmızı');
    for (const id of ['intro', ...letterSteps('red'), 'red-letter']) {
      await page.touchscreen.tap(40, 200);
      await expect(item(page)).toHaveAttribute('data-step-id', id);
      await finishSpeaking(page);
    }
    await expect(page.getByTestId('targets')).toHaveAttribute(
      'data-mode',
      'letterTouch',
    );
    await page.evaluate(() => document.exitFullscreen().catch(() => {}));
    for (const size of [
      { width: 360, height: 640 },
      { width: 844, height: 390 },
    ]) {
      await page.setViewportSize(size);
      const yes = (await page.getByTestId('target-yes').boundingBox())!;
      const no = (await page.getByTestId('target-no').boundingBox())!;
      for (const box of [yes, no]) {
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(120);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(size.width);
        expect(box.y + box.height).toBeLessThanOrEqual(size.height);
      }
    }
    await page.getByTestId('target-no').tap();
    await expectGlowVisible(page);
    await expect(stage(page)).toHaveAttribute('data-line', 'red-letter');
    await page.getByTestId('target-yes').tap();
    await expect(stage(page)).toHaveAttribute('data-line', 'red-letter-yes');
  });
});

test.describe('telefon, Harfler', () => {
  const { viewport, hasTouch, isMobile, userAgent } = devices['Pixel 7'];
  test.use({ viewport, hasTouch, isMobile, userAgent });

  test('Ö tanıtımı sığar; soruda iki büyük harften seçilir', async ({
    page,
  }) => {
    await blockAudio(page);
    await setupAlphabet(page, 'Ö');
    const ids = letterIds('oe');
    const tap = async (id: string) => {
      await page.touchscreen.tap(40, 200);
      await expect(item(page)).toHaveAttribute('data-step-id', id);
      await finishSpeaking(page);
    };
    await tap('intro');
    await tap('oe-subject');
    await expectLetterVisible(page, 'Ö');
    for (const id of ids.slice(1, ids.indexOf('oe-question') + 1)) {
      await tap(id);
    }
    const targets = page.getByTestId('targets');
    await expect(targets).toHaveAttribute('data-mode', 'letterTouch');
    await expect(targets.getByRole('button')).toHaveText(['K', 'Ö']);
    await page.getByTestId('target-yes').tap();
    await expect(stage(page)).toHaveAttribute('data-line', 'oe-question-yes');
  });
});

test.describe('telefon', () => {
  const { viewport, hasTouch, isMobile, userAgent } = devices['Pixel 7'];
  test.use({ viewport, hasTouch, isMobile, userAgent });

  for (const { name, label, color, mode } of [
    {
      name: 'yarı sorusu şekille',
      label: 'yeşil',
      color: 'green',
      mode: 'shapes',
    },
    {
      name: 'üçgen sorusu üçgenle',
      label: 'mavi',
      color: 'blue',
      mode: 'triangle',
    },
  ]) {
    test(`${name} gelir; hedefler büyük ve görselle çakışmaz`, async ({
      page,
    }) => {
      await blockAudio(page);
      await setupLearn(page, label);
      const ids = stepIds(color);
      const tap = async (id: string) => {
        await page.touchscreen.tap(40, 200);
        await expect(item(page)).toHaveAttribute('data-step-id', id);
        await finishSpeaking(page);
      };
      for (const id of [
        'intro',
        ...ids.slice(0, ids.indexOf(`${color}-question`) + 1),
      ]) {
        await tap(id);
      }
      await expect(page.getByTestId('targets')).toHaveAttribute(
        'data-mode',
        mode,
      );
      await expect(page.locator('img[src*="key"]')).toHaveCount(0);
      // Tam ekranda görünüm boyutu değiştirilemez.
      await page.evaluate(() => document.exitFullscreen().catch(() => {}));
      for (const size of [
        { width: 360, height: 640 },
        { width: 844, height: 390 },
        { width: 1024, height: 600 },
        { width: 800, height: 500 },
        { width: 375, height: 667 },
      ]) {
        await page.setViewportSize(size);
        const image = (await item(page).boundingBox())!;
        const yes = (await page.getByTestId('target-yes').boundingBox())!;
        const no = (await page.getByTestId('target-no').boundingBox())!;
        expect(
          Math.min(yes.width, yes.height, no.width),
        ).toBeGreaterThanOrEqual(120);
        expect(no.x - (yes.x + yes.width)).toBeGreaterThanOrEqual(48);
        expect(image.y + image.height).toBeLessThanOrEqual(yes.y);
        if (size.width > size.height) {
          // Kısa ekranda görsel yüksekliğin ~%35'inden küçük kalmaz.
          expect(image.height).toBeGreaterThanOrEqual(size.height * 0.35);
        }
        expect(yes.x).toBeGreaterThanOrEqual(0);
        expect(no.x + no.width).toBeLessThanOrEqual(size.width);
        expect(yes.y + yes.height).toBeLessThanOrEqual(size.height);
      }
      await expect(page.getByTestId('big-cursor')).toBeHidden();
      await page.getByTestId('target-yes').tap();
      await expect(stage(page)).toHaveAttribute(
        'data-line',
        `${color}-question-yes`,
      );
    });
  }

  for (const [color, move, name, image] of [
    ['sarı', 'colors-yellow', 'Yeşil yuvarlak', /answer-yes\.svg/],
    ['kahverengi', 'arms-up', 'Yukarı ok', /key-up\.svg/],
  ] as const) {
    test(`hareket adımı, ${color}: büyük düğmeyle tamamlanır`, async ({
      page,
    }) => {
      const sub = color === 'sarı' ? 'yellow' : 'brown';
      await blockAudio(page);
      await setupLearn(page, color);
      const tap = async (id: string) => {
        await page.touchscreen.tap(40, 200);
        await expect(item(page)).toHaveAttribute('data-step-id', id);
        await finishSpeaking(page);
      };
      for (const id of ['intro', ...stepIds(sub), `${move}-request`]) {
        await tap(id);
        if (id.endsWith('-question')) {
          await page.getByTestId('target-yes').tap();
          await finishSpeaking(page);
        }
      }
      const button = page.getByRole('button', { name });
      await expect(button).toHaveText('');
      await expect(button.locator('img')).toHaveAttribute('src', image);
      await page.evaluate(() => document.exitFullscreen().catch(() => {}));
      for (const size of [
        { width: 360, height: 640 },
        { width: 844, height: 390 },
      ]) {
        await page.setViewportSize(size);
        const box = (await button.boundingBox())!;
        const picture = (await item(page).boundingBox())!;
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(120);
        expect(picture.y + picture.height).toBeLessThanOrEqual(box.y);
        expect(box.y + box.height).toBeLessThanOrEqual(size.height);
      }
      await button.tap();
      await expect(stage(page)).toHaveAttribute('data-line', `${move}-done`);
    });
  }
});
