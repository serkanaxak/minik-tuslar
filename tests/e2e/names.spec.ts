import { expect, test } from '@playwright/test';

test('ad paketi service worker önbelleğine girmez (D-043)', async ({
  request,
}) => {
  const sw = await (await request.get('/sw.js')).text();
  expect(sw).toContain('index.html');
  expect(sw).not.toContain('assets/names');
});
