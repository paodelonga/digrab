// Screenshots of every panel state, against the local fixtures, for a visual check.
// Usage: node scripts/screens.mjs [outDir] [locale] [engine]
//   defaults: screens/, en-US, chromium (engine: chromium or firefox)
// Look at every image before calling UI work done: the widest states (paused with a
// failure, Portuguese, a 360 px window) are where layouts break.
import { chromium, firefox } from '@playwright/test';
import fs from 'node:fs';
import { mockSites, runScript, FAST, PARTS, REMOVED_ID, CHALLENGE_ID, ffLink, dlLink, rateLimiter, hashUrl, pressStart } from '../tests/fixtures.mjs';

const out = process.argv[2] || 'screens';
const locale = process.argv[3] || 'en-US';
const engine = process.argv[4] || 'chromium';
if (!['chromium', 'firefox'].includes(engine)) {
  console.error(`unknown engine "${engine}": use chromium or firefox`);
  process.exit(2);
}
const pt = /^pt/.test(locale);
fs.mkdirSync(out, { recursive: true });
const browser = await (engine === 'firefox' ? firefox : chromium).launch();
const panelSel = '#digrab .panel';
const shot = async (page, name) => {
  await page.waitForTimeout(400); // let entrance motion settle
  await page.locator(panelSel).screenshot({ path: `${out}/${name}.png` });
  console.log(`${out}/${name}.png`);
};
// Space kept around an element in its picture, so the shadow it casts is in the picture too.
const SHADOW_MARGIN_PX = 64;
async function shotWithShadow(page, locator, name) {
  const box = await locator.boundingBox();
  const viewport = page.viewportSize();
  const left = Math.max(0, box.x - SHADOW_MARGIN_PX);
  const top = Math.max(0, box.y - SHADOW_MARGIN_PX);
  const right = Math.min(viewport.width, box.x + box.width + SHADOW_MARGIN_PX);
  const bottom = Math.min(viewport.height, box.y + box.height + SHADOW_MARGIN_PX);
  await page.screenshot({ path: `${out}/${name}.png`, clip: { x: left, y: top, width: right - left, height: bottom - top } });
  console.log(`${out}/${name}.png`);
}
const fresh = async (opts = {}, viewport = { width: 1280, height: 900 }) => {
  const context = await browser.newContext({ locale, viewport, ...(engine === 'chromium' ? { deviceScaleFactor: 2 } : {}) });
  await mockSites(context, opts);
  return { context, page: await context.newPage() };
};
const btn = (page, en, ptName) => page.locator('#digrab').getByRole('button', { name: pt ? ptName : en, exact: true });
const history = [
  { id: 1, at: Date.now() - 3600e3, game: 'Example Game', total: 6, ok: 6, links: PARTS.map((p) => dlLink(p.id)) },
  { id: 2, at: Date.now() - 2 * 86400e3, game: 'Another Example: Deluxe Edition', total: 9, ok: 2, links: [dlLink('b1'), dlLink('b2')] },
];
const withFail = [`https://fuckingfast.co/${REMOVED_ID}#Example_Game_--_fitgirl-repacks.site_--_.part99.rar`, ...PARTS.map(ffLink)];
// A stand-in for Cloudflare's api.js with the widget's real compact size (150x140).
const fakeTurnstile = (r) => r.fulfill({ contentType: 'text/javascript', body: `window.turnstile = { render(el) {
  const b = document.createElement('div'); b.style.cssText = 'width:150px;height:140px;border:1px solid #ccc;background:#fafafa;font:12px sans-serif;display:flex;align-items:center;justify-content:center';
  b.textContent = 'Turnstile (150x140)'; el.append(b); return 'w'; } };` });

{ // game page: minimized bar with a long title, then open with Recent empty
  const { context, page } = await fresh();
  await page.route('https://fitgirl-repacks.site/**', (r) => r.fulfill({ contentType: 'text/html', body:
    `<!doctype html><meta charset="utf-8"><title>g</title><article><h1 class="entry-title">Example Game: The Definitive Edition – Build 1234567 + 12 DLCs + Bonus Soundtrack</h1>${PARTS.map((p) => `<a href="${ffLink(p)}">x</a>`).join('')}</article>` }));
  await page.goto('https://fitgirl-repacks.site/example-game/');
  await runScript(page, { userscript: true });
  await shot(page, '01-game-minimized-long-title');
  await page.locator('#digrab .title').click();
  await page.locator('#digrab details.recent > summary').click();
  await shot(page, '02-game-open-recent-empty');
  await context.close();
}
{ // paste with Recent filled
  const { context, page } = await fresh();
  await page.goto('https://paste.fitgirl-repacks.site/?a#b');
  await page.evaluate((h) => localStorage.setItem('digrab:history', JSON.stringify(h)), history);
  await runScript(page);
  await page.locator('#digrab details.recent > summary').click();
  await shot(page, '03-paste-recent-filled');
  await context.close();
}
{ // fuckingfast: list from a link waiting for Start, running, paused with a failure, finished with a failure
  const { context, page } = await fresh();
  await page.goto(hashUrl(withFail));
  await runScript(page, { userscript: true, config: { ...FAST, concurrency: 1, firstClick: 700, secondClick: 700 } });
  await shot(page, '04-ff-waiting-for-start');
  await pressStart(page);
  await page.waitForTimeout(200);
  await shot(page, '05-ff-running');
  await page.locator('#digrab .dot.fail').waitFor({ timeout: 15_000 });
  await btn(page, 'Pause', 'Pausar').click();
  await btn(page, 'Resume', 'Continuar').waitFor();
  await shot(page, '06-ff-paused-with-failure');
  await btn(page, 'Resume', 'Continuar').click();
  await page.locator('#digrab .note.warn:has(b), #digrab .note.err:has(b)').waitFor({ timeout: 60_000 });
  await shot(page, '07-ff-finished-with-failure');
  await context.close();
}
{ // fuckingfast: rate limit pause, then finished
  const { context, page } = await fresh({ limited: rateLimiter({ from: 3, count: 4 }) });
  await page.goto(hashUrl(PARTS.map(ffLink)));
  await runScript(page, { userscript: true, config: { ...FAST, backoff429: 4000, concurrency: 4 } });
  await pressStart(page);
  await page.locator('#digrab .note.warn').waitFor({ timeout: 20_000 });
  await shot(page, '08-ff-cooldown');
  await page.locator('#digrab .note.ok').waitFor({ timeout: 60_000 });
  await shot(page, '09-ff-finished');
  await context.close();
}
{ // fuckingfast: a part waiting for a Cloudflare check (purple frame, wrapped status)
  const { context, page } = await fresh();
  await page.goto(hashUrl([`https://fuckingfast.co/${CHALLENGE_ID}#Example_Game_--_fitgirl-repacks.site_--_.part01.rar`, ffLink(PARTS[1])]));
  await runScript(page, { userscript: true, config: { ...FAST, concurrency: 1 } });
  await pressStart(page);
  await page.locator('#digrab .dot.att').waitFor({ timeout: 10_000 });
  await page.waitForTimeout(500);
  await shot(page, '10-ff-captcha');
  await context.close();
}
{ // demo: the captcha moment, widget centred in its frame
  const { context, page } = await fresh();
  await page.route('https://challenges.cloudflare.com/turnstile/v0/api.js*', fakeTurnstile);
  await page.goto('https://fuckingfast.co/#digrab-demo');
  await runScript(page, { config: FAST });
  await page.locator('#digrab .demo-frame.att').waitFor({ timeout: 15_000 });
  await page.waitForTimeout(1600);
  await shot(page, '11-demo-captcha');
  await context.close();
}
{ // fuckingfast: input view with Recent
  const { context, page } = await fresh();
  await page.goto('https://fuckingfast.co/');
  await page.evaluate((h) => localStorage.setItem('digrab:history', JSON.stringify(h)), history);
  await runScript(page);
  await shot(page, '12-ff-input-recent');
  await context.close();
}
{ // 360 px window: paused with a failure, the tightest footer
  const { context, page } = await fresh({}, { width: 360, height: 740 });
  await page.goto(hashUrl(withFail));
  await runScript(page, { userscript: true, config: { ...FAST, concurrency: 1, firstClick: 700, secondClick: 700 } });
  await pressStart(page);
  await page.locator('#digrab .dot.fail').waitFor({ timeout: 15_000 });
  await btn(page, 'Pause', 'Pausar').click();
  await btn(page, 'Resume', 'Continuar').waitFor();
  await shot(page, '13-narrow-paused-with-failure');
  await context.close();
}
{ // a plain fuckingfast page: the floating button, which must have the minimized bar's edge and shadow (state 01)
  const { context, page } = await fresh();
  await page.goto('https://fuckingfast.co/');
  await runScript(page, { userscript: true });
  const pill = page.getByRole('button', { name: 'Digrab' });
  await pill.evaluate((node) => Promise.all(node.getAnimations().map((animation) => animation.finished)));
  await shotWithShadow(page, pill, '14-ff-pill');
  await context.close();
}
await browser.close();
