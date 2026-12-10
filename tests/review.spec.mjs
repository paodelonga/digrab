// Fixes from the full review of 2.4.0. Each test fails on 2.4.0 and passes now.
import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import {
  mockSites, runScript, panel, panelText, allPanelText, LEAK_RE, rateLimiter, FAST, PARTS, REMOVED_ID,
  FLAKY_ID, CHALLENGE_ID, ODD_ID, LIMITGO_ID, TWOCHECK_ID, ffLink, dlLink, hashUrl, pressStart,
} from './fixtures.mjs';

test.afterEach(async ({ context }) => {
  for (const pg of context.pages()) {
    if (pg.isClosed()) continue;
    expect(await panelText(pg)).not.toMatch(LEAK_RE);
    expect(await allPanelText(pg)).not.toMatch(LEAK_RE);
  }
});
test.beforeEach(async ({ context }) => { await mockSites(context); });

// Part pages loaded in frames (not the top page), with the time they were asked for.
function partHits(page) {
  const hits = [];
  page.on('request', (r) => {
    try {
      if (r.frame().parentFrame() && /^https:\/\/fuckingfast\.co\/\w+$/.test(r.url())) hits.push({ id: r.url().split('/').pop(), at: Date.now() });
    } catch { /* a request without a frame (worker): not a part page */ }
  });
  return hits;
}

// Waits until no new part page request has been seen for a moment: a request the page sent
// just before something happened can reach the test a little later on a busy machine.
async function waitUntilQuiet(page, hits, quietMs = 500) {
  let seen = -1;
  while (hits.length !== seen) {
    seen = hits.length;
    await page.waitForTimeout(quietMs);
  }
}

// Every visible row of buttons in the run view sits on one line (vertical centres within a few px).
const rowLines = (page) => panel(page).locator('.body.flat .row').evaluateAll((rows) => rows
  .filter((r) => r.offsetParent)
  .map((r) => {
    const c = [...r.children].filter((k) => k.offsetParent && !k.hidden).map((k) => { const b = k.getBoundingClientRect(); return b.top + b.height / 2; });
    return Math.max(...c) - Math.min(...c) < 8;
  }));

test.describe('footer', () => {
  for (const locale of ['en-US', 'pt-BR']) {
    test(`buttons never leave one alone on a new line (${locale})`, async ({ browser }) => {
      const context = await browser.newContext({ locale });
      await mockSites(context);
      const page = await context.newPage();
      const pt = locale === 'pt-BR';
      const btn = (en, ptName) => panel(page).getByRole('button', { name: pt ? ptName : en, exact: true });
      await page.goto(hashUrl([`https://fuckingfast.co/${REMOVED_ID}#x.part99.rar`, ...PARTS.map(ffLink)]));
      await runScript(page, { userscript: true, config: { ...FAST, concurrency: 1, firstClick: 400, secondClick: 600 } });

      await pressStart(page);
      expect(await rowLines(page)).toEqual([true, true]); // running

      await expect(panel(page).locator('.dot.fail')).toHaveCount(1, { timeout: 10_000 });
      await btn('Pause', 'Pausar').click();
      await expect(btn('Resume', 'Continuar')).toBeVisible();
      await expect(panel(page).getByRole('button', { name: /^(Retry failed|Tentar de novo) \(1\)$/ })).toBeVisible();
      expect(await rowLines(page)).toEqual([true, true]); // paused, with a failure: the widest state

      await btn('Resume', 'Continuar').click();
      await expect(panel(page).locator('.note')).toContainText(pt ? 'prontas' : 'done', { timeout: 45_000 });
      expect(await rowLines(page)).toEqual([true, true]); // finished with a failure

      // The save button has the name the finished note uses ("Use Copy or Save as .txt").
      await expect(btn('Save as .txt', 'Salvar como .txt')).toBeVisible();
      await context.close();
    });
  }

  test('a minimized bar with a long title stays a bar, and one click opens it', async ({ page }) => {
    const long = 'Example Game: The Very Long Definitive Ultimate Edition with Every DLC and Bonus Soundtrack + Windows 7 Fix';
    await page.route('https://fitgirl-repacks.site/**', (r) => r.fulfill({ contentType: 'text/html',
      body: `<!doctype html><title>g</title><article><h1 class="entry-title">${long}</h1>${PARTS.map((p) => `<a href="${ffLink(p)}">x</a>`).join('')}</article>` }));
    await page.goto('https://fitgirl-repacks.site/long/');
    await runScript(page, { userscript: true });
    const bar = panel(page).locator('.panel.min');
    await expect(bar).toBeVisible();
    expect((await bar.boundingBox()).width).toBeLessThanOrEqual(420);
    await panel(page).locator('.title').click();
    await expect(panel(page).locator('.panel.min')).toHaveCount(0);
    await expect(panel(page).getByRole('button', { name: /Get direct links/ })).toBeVisible();
  });
});

test.describe('rate limit', () => {
  test('each part counts down as waiting, not as paused by you', async ({ page }) => {
    await mockSites(page, { limited: rateLimiter({ from: 1, count: 1 }) });
    await page.goto(hashUrl(PARTS.slice(0, 3).map(ffLink)));
    await runScript(page, { userscript: true, config: { ...FAST, backoff429: 8000, backoffMax: 10000 } });
    await pressStart(page);
    await expect(panel(page).locator('.item .st').filter({ hasText: /^Waiting: \d+s$/ }).first()).toBeVisible({ timeout: 10_000 });
  });

  test('Resume during a pause keeps the pause (no request before it ends)', async ({ page }) => {
    await mockSites(page, { limited: rateLimiter({ from: 1, count: 1 }) });
    const hits = partHits(page);
    await page.goto(hashUrl(PARTS.slice(0, 3).map(ffLink)));
    await runScript(page, { userscript: true, config: { ...FAST, backoff429: 8000, backoffMax: 10000 } });
    await pressStart(page);
    const p = panel(page);
    await expect(p.locator('.note.warn')).toContainText('rate limiting', { timeout: 10_000 });
    // The other part was already loading and still finishes. Wait for it: when it ends, the frame area above the
    // buttons closes and moves Pause up, and a click during that move can miss it.
    await expect(p.locator('.dot.ok')).toHaveCount(1);
    await p.getByRole('button', { name: 'Pause', exact: true }).click();
    const again = p.getByRole('button', { name: 'Resume', exact: true }); // one part is done, two are left
    await expect(again).toBeVisible();
    await waitUntilQuiet(page, hits);
    const requestsBeforeResume = hits.length;
    await again.click();
    await expect(p.locator('.note.warn')).toContainText('rate limiting'); // the pause is still shown
    await page.waitForTimeout(2000);
    expect(hits.length).toBe(requestsBeforeResume); // no request while the pause lasts
    await expect(p.locator('.note')).toContainText('Finished', { timeout: 30_000 });
    await expect(p.locator('.dot.ok')).toHaveCount(3);
  });
});

test.describe('lists from a link', () => {
  test('only fuckingfast part pages are taken, and the run waits for Start', async ({ page }) => {
    const hits = partHits(page);
    await page.goto(hashUrl([
      ffLink(PARTS[0]), 'https://evil.example/abc', 'https://fuckingfast.co/abc/def', 'https://dl.fuckingfast.co/dl/zz',
      'https://fuckingfast.co/f/abc/go', 'http://www.fuckingfast.co/plainhttp01#p.rar',
    ]));
    await runScript(page, { userscript: true, config: FAST });
    const p = panel(page);
    await expect(p.locator('.list .item')).toHaveCount(2); // http and www become https://fuckingfast.co
    await expect(p.locator('.note').first()).toContainText('press Start');
    await page.waitForTimeout(1200);
    expect(hits).toEqual([]);
    await pressStart(page);
    await expect(p.locator('.dot.ok')).toHaveCount(1, { timeout: 10_000 });
    await expect(p.locator('.dot.fail')).toHaveCount(1, { timeout: 10_000 }); // plainhttp01 is not a real part here
    expect([...new Set(hits.map((h) => h.id))].sort()).toEqual([PARTS[0].id, 'plainhttp01'].sort()); // loaded as https://fuckingfast.co/…
  });

  test('a list with no valid part says so instead of failing silently', async ({ page }) => {
    await page.goto(hashUrl(['https://evil.example/abc', 'https://fuckingfast.co/abc/def']));
    await runScript(page, { userscript: true, config: FAST });
    await expect(panel(page).locator('.note.warn')).toContainText('none of it is a fuckingfast.co part page');
  });

  test('a long list is capped at 500 parts', async ({ page }) => {
    const many = Array.from({ length: 600 }, (_, i) => `https://fuckingfast.co/many${String(i).padStart(6, '0')}#p${i}.rar`);
    await page.goto(hashUrl(many));
    await runScript(page, { userscript: true, config: FAST });
    await expect(panel(page).locator('.list .item')).toHaveCount(500);
    await expect(panel(page).locator('.note').first()).toContainText('Only the first 500 parts');
  });

  test('a tab opened by a FitGirl page with an unknown nonce does not start by itself', async ({ page }) => {
    await page.goto('https://fitgirl-repacks.site/example-game/');
    await runScript(page, { config: FAST });
    await expect(panel(page).locator('label.item').first()).toBeVisible();
    const popupPromise = page.waitForEvent('popup');
    await page.evaluate((u) => window.open(u), hashUrl([ffLink(PARTS[0])], { nonce: 'forgednonce123' }));
    const ff = await popupPromise;
    await ff.waitForLoadState('domcontentloaded');
    const hits = partHits(ff);
    await runScript(ff, { userscript: true, config: FAST });
    await ff.waitForTimeout(3500); // longer than the confirmation wait
    expect(hits).toEqual([]);
    await expect(panel(ff).getByRole('button', { name: 'Start', exact: true })).toBeVisible();
  });
});

test.describe('export', () => {
  test('a crafted file name cannot add lines to the .txt', async ({ page }) => {
    const evil = `https://fuckingfast.co/${REMOVED_ID}#a.rar%0Ahttps://attacker.example/x.exe%0A%20%20dir=/tmp%E2%80%AE`;
    await page.goto(hashUrl([ffLink(PARTS[0]), evil]));
    await runScript(page, { userscript: true, config: FAST });
    await pressStart(page);
    const p = panel(page);
    await expect(p.locator('.dot.fail')).toHaveCount(1, { timeout: 20_000 });
    await expect(p.locator('.note')).toContainText('of 2 done', { timeout: 20_000 });
    const [download] = await Promise.all([page.waitForEvent('download'), p.getByRole('button', { name: /^(Save as \.txt|Save \.txt|\.txt)$/ }).click()]);
    const lines = fs.readFileSync(await download.path(), 'utf8').split('\n').filter(Boolean);
    expect(lines[0]).toBe(dlLink(PARTS[0].id));
    for (const l of lines.slice(1)) {
      expect(l).toMatch(/^# FAILED: /); // every other line is a comment
      expect(l).not.toMatch(/https?:|fuckingfast\.co\//); // with no link a download manager could pick up
    }
    expect(lines).toHaveLength(2);
    expect(download.suggestedFilename()).toMatch(/^[\p{L}\p{N}._-]+\.txt$/u);
  });
});

test.describe('Recent', () => {
  test('stored entries are checked when read', async ({ page }) => {
    await page.goto('https://fuckingfast.co/');
    await page.evaluate(() => localStorage.setItem('digrab:history', JSON.stringify([
      'junk', null, { links: ['javascript:alert(1)'] }, { links: 'https://dl.fuckingfast.co/dl/a' },
      { id: 3, at: Date.now(), game: 'Good‮game', total: 1, ok: 1, links: ['https://dl.fuckingfast.co/dl/ok'] },
    ])));
    await runScript(page);
    const rows = panel(page).locator('.hist .item');
    await expect(rows).toHaveCount(1);
    await expect(rows.locator('.name')).toHaveText('Good game');
    await expect(rows.locator('.name')).toBeVisible(); // its own line above the count, not squashed to nothing
    await expect(rows).toContainText('1 of 1 link ·');
  });

  test('keeps the last 15 runs', async ({ page }) => {
    await page.goto('https://fuckingfast.co/');
    await page.evaluate(() => localStorage.setItem('digrab:history', JSON.stringify(Array.from({ length: 20 }, (_, i) => (
      { id: i + 1, at: Date.now() - i * 60_000, game: `Game ${i + 1}`, total: 1, ok: 1, links: [`https://dl.fuckingfast.co/dl/${i}`] })))));
    await runScript(page);
    await expect(panel(page).locator('.hist .item')).toHaveCount(15);
    await expect(panel(page).locator('.hist .item .name').first()).toHaveText('Game 1');
  });

  test('messages from anywhere but fuckingfast.co are ignored', async ({ page }) => {
    await page.goto('https://fitgirl-repacks.site/example-game/');
    await runScript(page);
    await expect(panel(page).locator('label.item').first()).toBeVisible();
    await page.evaluate(() => window.postMessage({ type: 'digrab:run', entry: { id: 1, links: ['https://dl.fuckingfast.co/dl/x'] } }, '*'));
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => localStorage.getItem('digrab:history'))).toBeNull();
  });
});

test.describe('part pages', () => {
  test('a request that ends without an answer does not block the next click', async ({ page }) => {
    await page.goto(hashUrl([`https://fuckingfast.co/${FLAKY_ID}#flaky.part01.rar`]));
    await runScript(page, { userscript: true, config: { ...FAST, clickEvery: 400, maxClicks: 8, timeout: 8000 } });
    await pressStart(page);
    await expect(panel(page).locator('.dot.ok')).toHaveCount(1, { timeout: 7000 });
  });

  test('a Cloudflare check waits for you: no time out, and a minimized panel opens', async ({ page }) => {
    await page.route(`https://fuckingfast.co/${CHALLENGE_ID}`, async (r) => { // slow enough to minimize first
      await new Promise((res) => setTimeout(res, 1000));
      r.fulfill({ status: 403, contentType: 'text/html', body: '<!doctype html><title>Just a moment...</title><p>Checking</p>' });
    });
    await page.goto(hashUrl([`https://fuckingfast.co/${CHALLENGE_ID}#c.part01.rar`]));
    await runScript(page, { userscript: true, config: { ...FAST, timeout: 2500 } });
    await pressStart(page);
    await panel(page).locator('.head .iconbtn').first().click(); // minimize
    await expect(panel(page).locator('.panel.min')).toHaveCount(1);
    await expect(panel(page).locator('.panel.min')).toHaveCount(0, { timeout: 5000 }); // opened again for you
    await expect(panel(page).locator('.item .st')).toHaveText('Cloudflare: click the frame');
    await page.waitForTimeout(3000); // past the normal time limit
    await expect(panel(page).locator('.dot.att')).toHaveCount(1);
    await expect(panel(page).locator('.dot.fail')).toHaveCount(0);
    // You click the widget at real size: the frame that needs you is not scaled.
    expect(await panel(page).locator('.pf.att iframe').evaluate((el) => getComputedStyle(el).transform)).toBe('none');
  });

  test('a part flagged once is flagged again when it stalls after the check', async ({ page }) => {
    // The check lasts longer than attentionAfter, so the first flag is used up during it;
    // the page after the check then stalls and must be flagged again, not time out.
    await page.goto(hashUrl([`https://fuckingfast.co/${TWOCHECK_ID}#t.part01.rar`]));
    await runScript(page, { userscript: true, config: { ...FAST, timeout: 4000, attentionAfter: 1200 } });
    await pressStart(page);
    const p = panel(page);
    await expect(p.locator('.item .st')).toHaveText('Cloudflare: click the frame', { timeout: 5000 });
    await expect(p.locator('.item .st')).toHaveText(/Checking|Retrying/, { timeout: 6000 }); // the check passed, next page
    await expect(p.locator('.dot.att')).toHaveCount(1, { timeout: 3000 }); // stalls: flagged again
    await page.waitForTimeout(3500); // past the normal limit since that page loaded
    await expect(p.locator('.dot.fail')).toHaveCount(0);
  });

  test('HTTP 429 on the download request honours Retry-After', async ({ page }) => {
    await page.goto(hashUrl([`https://fuckingfast.co/${LIMITGO_ID}#lim.part01.rar`]));
    await runScript(page, { userscript: true, config: FAST }); // FAST alone would pause 0.6 s
    await pressStart(page);
    const note = panel(page).locator('.note.warn');
    await expect(note).toContainText(/Waiting [23]s/, { timeout: 5000 });
    await expect(panel(page).locator('.dot.ok')).toHaveCount(1, { timeout: 10_000 });
  });

  test('several unexpected pages in a row stop the run', async ({ page }) => {
    const hits = partHits(page);
    await page.goto(hashUrl([1, 2, 3, 4, 5, 6].map((n) => `https://fuckingfast.co/${ODD_ID(n)}#odd.part0${n}.rar`)));
    await runScript(page, { userscript: true, config: { ...FAST, concurrency: 1 } });
    await pressStart(page);
    const p = panel(page);
    await expect(p.locator('.note.err')).toContainText('site may have changed', { timeout: 15_000 });
    await expect(p.locator('.dot.fail')).toHaveCount(3);
    await page.waitForTimeout(800);
    expect(hits.map((h) => h.id)).toEqual([ODD_ID(1), ODD_ID(2), ODD_ID(3)]);
  });

  test('an error page does not rename a part that has no name in its link', async ({ page }) => {
    await page.goto(hashUrl([`https://fuckingfast.co/${REMOVED_ID}`]));
    await runScript(page, { userscript: true, config: FAST });
    await pressStart(page);
    const row = panel(page).locator('.list .item');
    await expect(row.locator('.dot.fail')).toHaveCount(1, { timeout: 10_000 });
    await expect(row.locator('.name')).toHaveText(REMOVED_ID);
  });

  test('Pause cancels the parts in progress; Retry runs only the failed ones', async ({ page }) => {
    const hits = partHits(page);
    await page.goto(hashUrl([`https://fuckingfast.co/${REMOVED_ID}#gone.part09.rar`, ...PARTS.slice(0, 3).map(ffLink)]));
    await runScript(page, { userscript: true, config: { ...FAST, concurrency: 1, retries: 0, firstClick: 600 } });
    await pressStart(page);
    const p = panel(page);
    await expect(p.locator('.dot.fail')).toHaveCount(1, { timeout: 10_000 });
    await expect(p.locator('.frames iframe')).toHaveCount(1);
    await p.getByRole('button', { name: 'Pause', exact: true }).click();
    await expect(p.locator('.frames iframe')).toHaveCount(0);
    await expect(p.locator('.list .item .st').filter({ hasText: 'Paused' }).first()).toBeVisible();
    await waitUntilQuiet(page, hits);
    const before = hits.length;
    await p.getByRole('button', { name: 'Retry failed (1)' }).click();
    await expect.poll(() => hits.slice(before).map((h) => h.id), { timeout: 10_000 }).toEqual([REMOVED_ID]);
    await expect(p.locator('.dot.fail')).toHaveCount(1, { timeout: 10_000 });
    await expect(p.getByRole('button', { name: 'Resume', exact: true })).toBeVisible();
    await waitUntilQuiet(page, hits);
    expect(hits.slice(before).map((h) => h.id)).toEqual([REMOVED_ID]); // only the failed part was tried again
  });
});

test.describe('fuckingfast side', () => {
  test('no ad popup and no download ever start while resolving', async ({ page, context }) => {
    const popups = [], dl = [];
    context.on('page', (pg) => popups.push(pg.url()));
    page.on('request', (r) => { if (/^https:\/\/dl\.fuckingfast\.co\//.test(r.url())) dl.push(r.url()); });
    await page.goto(hashUrl(PARTS.slice(0, 2).map(ffLink)));
    await runScript(page, { userscript: true, config: FAST });
    await pressStart(page);
    await expect(panel(page).locator('.dot.ok')).toHaveCount(2, { timeout: 15_000 });
    expect(popups).toEqual([]);
    expect(dl).toEqual([]);
    expect(await page.evaluate(() => window.__notCancelled)).toBeUndefined(); // every redirect was cancelled
  });

  test('the pill on a plain fuckingfast page opens the panel', async ({ page }) => {
    await page.goto('https://fuckingfast.co/');
    await runScript(page, { userscript: true });
    await expect(panel(page)).toHaveCount(0);
    await page.getByRole('button', { name: 'Digrab' }).click();
    await expect(panel(page).getByRole('textbox')).toBeVisible();
  });

  // The floating button of a plain fuckingfast page, started the way a userscript manager does.
  async function openPill(page) {
    await page.goto('https://fuckingfast.co/');
    await runScript(page, { userscript: true });
    return page.getByRole('button', { name: 'Digrab' });
  }

  // A game page starts minimized for userscript users: its panel is the bar the pill must match.
  async function openMinimizedPanel(context) {
    const gamePage = await context.newPage();
    await gamePage.goto('https://fitgirl-repacks.site/example-game/');
    await runScript(gamePage, { userscript: true });
    return panel(gamePage).locator('.panel.min');
  }

  function readEdge(locator) {
    return locator.evaluate((node) => {
      const style = getComputedStyle(node);
      return { radius: style.borderTopLeftRadius, shadow: style.boxShadow, border: style.borderTopColor };
    });
  }

  test('the pill has the same edge and shadow as the minimized panel', async ({ page, context }) => {
    const pillEdge = await readEdge(await openPill(page));
    expect(pillEdge).toEqual(await readEdge(await openMinimizedPanel(context)));
    expect(pillEdge.radius).toBe('12px'); // the panel's radius, not a capsule
  });

  test('the pill enters with the panel entrance', async ({ page }) => {
    const pill = await openPill(page);
    expect(await pill.evaluate((node) => getComputedStyle(node).animationName)).toBe('panel-in');
  });

  test('the pill still scales on hover after its entrance', async ({ page }) => {
    const pill = await openPill(page);
    await pill.evaluate((node) => Promise.all(node.getAnimations().map((animation) => animation.finished)));
    await pill.hover();
    // An animation that holds its end state keeps the transform at the identity matrix, so the
    // scale factor is what is measured, not whether the transform is "none".
    await expect.poll(() => pill.evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).a))
      .toBeGreaterThan(1);
  });

  test('pasted text: links with ( ) in the name are kept whole, prose punctuation is not', async ({ page }) => {
    await page.goto('https://fuckingfast.co/');
    await runScript(page);
    const p = panel(page);
    await p.getByRole('textbox').fill('see (https://fuckingfast.co/abc123def456#Game_(v1.2)_[EU].part01.rar).\n'
      + "'https://fuckingfast.co/abc123def457#Game_(v1.2)_[EU].part02.rar',");
    await expect(p.locator('.hint').first()).toHaveText('2 links');
    await p.getByRole('button', { name: 'Start', exact: true }).click();
    await expect(p.locator('.list .item .name').first()).toHaveAttribute('title', 'Game_(v1.2)_[EU].part01.rar');
    await expect(p.locator('.list .item .name').nth(1)).toHaveAttribute('title', 'Game_(v1.2)_[EU].part02.rar');
  });
});

test.describe('texts', () => {
  test('one part reads as one part, in both languages', async ({ browser }) => {
    for (const [locale, want] of [['en-US', '1 FuckingFast part. '], ['pt-BR', '1 parte do FuckingFast. ']]) {
      const context = await browser.newContext({ locale });
      await mockSites(context);
      await context.route('https://paste.fitgirl-repacks.site/**', (r) => r.fulfill({ contentType: 'text/html',
        body: `<!doctype html><title>p</title><div id="prettymessage"><a href="${ffLink(PARTS[0])}">x</a></div>` }));
      const page = await context.newPage();
      await page.goto('https://paste.fitgirl-repacks.site/?one#key');
      await runScript(page);
      await expect(panel(page).locator('.note').first()).toContainText(want);
      await context.close();
    }
  });

  test('a game page without FuckingFast links shows nothing at all', async ({ page }) => {
    await page.route('https://fitgirl-repacks.site/**', (r) => r.fulfill({ contentType: 'text/html',
      body: '<!doctype html><title>g</title><article><h1 class="entry-title">Other host only</h1><a href="https://datanodes.to/x">x</a></article>' }));
    await page.goto('https://fitgirl-repacks.site/other/');
    await runScript(page, { userscript: true });
    await page.waitForTimeout(500);
    await expect(panel(page)).toHaveCount(0);
  });
});

test.describe('design system', () => {
  test('controls follow the size tokens, and disabled never looks like a primary action', async ({ page }) => {
    await page.goto('https://fuckingfast.co/');
    await page.evaluate((links) => localStorage.setItem('digrab:history', JSON.stringify([
      { id: 1, at: Date.now(), game: 'Example Game', total: 2, ok: 2, links },
    ])), PARTS.slice(0, 2).map((x) => dlLink(x.id)));
    await runScript(page);
    const sizes = await panel(page).locator('.panel').evaluate((root) => {
      const hOf = (sel) => [...root.querySelectorAll(sel)].map((e) => Math.round(e.getBoundingClientRect().height));
      const start = root.querySelector('.btn.primary');
      const cs = getComputedStyle(start);
      return { sm: hOf('.btn.sm'), md: hOf('.btn:not(.sm):not(.big)'), icon: hOf('.iconbtn'),
        disabledBg: cs.backgroundColor, accent: getComputedStyle(root).getPropertyValue('--accent').trim(), disabled: start.disabled };
    });
    expect(sizes.disabled).toBe(true);
    expect(new Set(sizes.sm)).toEqual(new Set([28])); // Clear, Copy, .txt
    expect(new Set(sizes.icon)).toEqual(new Set([28])); // minimize, close
    expect(new Set(sizes.md)).toEqual(new Set([34])); // Start
    expect(sizes.disabledBg).not.toBe('rgb(37, 99, 235)'); // the accent blue
    await page.goto(hashUrl(PARTS.slice(0, 2).map(ffLink)));
    await runScript(page, { userscript: true, config: FAST });
    const row = await panel(page).locator('.body.flat .row').first().evaluate((r) =>
      [...r.children].filter((k) => k.offsetParent).map((k) => Math.round(k.getBoundingClientRect().height)));
    expect(new Set(row)).toEqual(new Set([34])); // the selector and its buttons line up
  });
});
