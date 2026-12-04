// Screenshots of every panel state, against the local fixtures, for a visual check.
// Usage: node scripts/screens.mjs [outDir] [locale]   (default: screens/, en-US)
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import { mockSites, runScript, FAST, PARTS, ffLink, rateLimiter } from '../tests/fixtures.mjs';

const out = process.argv[2] || 'screens';
const locale = process.argv[3] || 'en-US';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const shot = async (page, name) => {
  await page.waitForTimeout(300);
  await page.locator('#ff-grabber .panel').screenshot({ path: `${out}/${name}.png` });
  console.log(`${out}/${name}.png`);
};
const fresh = async (opts = {}) => {
  const context = await browser.newContext({ locale, deviceScaleFactor: 2, viewport: { width: 1280, height: 900 } });
  await mockSites(context, opts);
  return { context, page: await context.newPage() };
};
const history = [
  { id: 1, at: Date.now() - 3600e3, game: 'Example Game', total: 6, ok: 6, links: ['https://dl.fuckingfast.co/dl/a'] },
  { id: 2, at: Date.now() - 2 * 86400e3, game: 'Another Example: Deluxe Edition', total: 9, ok: 8, links: ['https://dl.fuckingfast.co/dl/b'] },
];

{ // game page, Recent open and empty
  const { context, page } = await fresh();
  await page.goto('https://fitgirl-repacks.site/example-game/');
  await runScript(page);
  await page.locator('#ff-grabber details.recent > summary').click();
  await shot(page, '1-game-recent-empty');
  await context.close();
}
{ // paste, Recent open and filled
  const { context, page } = await fresh();
  await page.goto('https://paste.fitgirl-repacks.site/?a#b');
  await page.evaluate((h) => localStorage.setItem('ffgrab:history', JSON.stringify(h)), history);
  await runScript(page);
  await page.locator('#ff-grabber details.recent > summary').click();
  await shot(page, '2-paste-recent-filled');
  await context.close();
}
{ // fuckingfast: rate limit cooldown, then finished
  const { context, page } = await fresh({ limited: rateLimiter({ from: 3, count: 4 }) });
  const list = PARTS.map(ffLink);
  await page.goto(`https://fuckingfast.co/${PARTS[0].id}#ffgrab=${encodeURIComponent(JSON.stringify(list))}`);
  await runScript(page, { userscript: true, config: { ...FAST, backoff429: 4000, concurrency: 4 } });
  await page.locator('#ff-grabber .note.warn').waitFor({ timeout: 20_000 });
  await shot(page, '3-ff-cooldown');
  await page.locator('#ff-grabber .note.ok, #ff-grabber .note.warn:has(b)').waitFor({ timeout: 60_000 });
  await shot(page, '4-ff-finished');
  await context.close();
}
{ // fuckingfast: input view with Recent
  const { context, page } = await fresh();
  await page.goto('https://fuckingfast.co/');
  await page.evaluate((h) => localStorage.setItem('ffgrab:history', JSON.stringify(h)), history);
  await runScript(page);
  await shot(page, '5-ff-input-recent');
  await context.close();
}
await browser.close();
