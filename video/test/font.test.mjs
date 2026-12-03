import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openPage } from '../tools/still.mjs';

// document.fonts.check() returns true for any family without a FontFace,
// installed or not, so the font check must measure the face instead.
test('font check tells an installed face from a missing one', async () => {
  const { page, close } = await openPage();
  try {
    assert.equal(await page.evaluate(() => window.__fontAvailable('Impact')), true);
    assert.equal(await page.evaluate(() => window.__fontAvailable('Menlo')), true);
    assert.equal(await page.evaluate(() => window.__fontAvailable('NoSuchFontXYZ')), false);
  } finally {
    await close();
  }
});
