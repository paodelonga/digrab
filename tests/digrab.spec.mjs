import { test, expect } from '@playwright/test';
import { mockSites, runScript, panel, panelText, allPanelText, LEAK_RE, rateLimiter, FAST, PARTS, OPTIONAL, REMOVED_ID, ffLink, dlLink, hashUrl, pressStart } from './fixtures.mjs';

// After every test, whatever state the panels ended in must read cleanly, in every tab,
// hidden parts, tooltips and accessible names included.
test.afterEach(async ({ context }) => {
  for (const pg of context.pages()) {
    if (pg.isClosed()) continue;
    expect(await panelText(pg)).not.toMatch(LEAK_RE);
    expect(await allPanelText(pg)).not.toMatch(LEAK_RE);
  }
});

// Context-wide: every tab, including ones the script opens, stays on the local fixtures.
test.beforeEach(async ({ context }) => { await mockSites(context); });

test.describe('part list', () => {
  test('paste page lists the parts with short names', async ({ page }) => {
    await page.goto('https://paste.fitgirl-repacks.site/?abc#key');
    await runScript(page);
    const p = panel(page);
    await expect(p.locator('label.item')).toHaveCount(PARTS.length);
    await expect(p.locator('label.item .name').first()).toHaveText('part01.rar');
    await expect(p.locator('.title')).toHaveText('Example Game');
    await expect(p.getByRole('button', { name: `Get direct links (${PARTS.length})` })).toBeVisible();
  });

  test('game page uses the post title and keeps optional file names', async ({ page }) => {
    await page.goto('https://fitgirl-repacks.site/example-game/');
    await runScript(page);
    const p = panel(page);
    await expect(p.locator('.title')).toHaveText('Example Game: Deluxe Edition');
    await expect(p.locator('label.item')).toHaveCount(PARTS.length + OPTIONAL.length); // DataNodes link ignored
    await expect(p.locator('label.item .name').last()).toHaveText(OPTIONAL[0].file);
  });

  test('the collapse button keeps the panel collapsed even when the bar cannot tell which button was clicked', async ({ page }) => {
    await page.goto('https://paste.fitgirl-repacks.site/?abc#key');
    await runScript(page);
    const collapseButton = panel(page).getByRole('button', { name: 'Collapse' });
    // The bar opens a collapsed panel on any click that is not on a button: make this button invisible to it.
    await collapseButton.evaluate((node) => { node.closest = () => null; });
    await collapseButton.click();
    await expect(panel(page).locator('.panel.min')).toHaveCount(1);
  });

  for (const [locale, collapse, expand] of [['en-US', 'Collapse', 'Expand'], ['pt-BR', 'Recolher', 'Expandir']]) {
    test.describe(`in ${locale}`, () => {
      test.use({ locale });

      test('the collapse button is named for what it does next', async ({ page }) => {
        await page.goto('https://paste.fitgirl-repacks.site/?abc#key');
        await runScript(page);
        await panel(page).getByRole('button', { name: collapse }).click();
        await panel(page).getByRole('button', { name: expand }).click();
        await expect(panel(page).getByRole('button', { name: collapse })).toBeVisible();
      });
    });
  }

  test('the collapse button shows a minus while the panel is open and a plus once it is collapsed', async ({ page }) => {
    await page.goto('https://paste.fitgirl-repacks.site/?abc#key');
    await runScript(page);
    await expect(panel(page).getByRole('button', { name: 'Collapse' })).toHaveText('–');
    await panel(page).getByRole('button', { name: 'Collapse' }).click();
    await expect(panel(page).getByRole('button', { name: 'Expand' })).toHaveText('+');
    await panel(page).getByRole('button', { name: 'Expand' }).click();
    await expect(panel(page).getByRole('button', { name: 'Collapse' })).toHaveText('–');
  });

  test('the collapse button shows a plus when a game page starts collapsed', async ({ page }) => {
    await page.goto('https://fitgirl-repacks.site/example-game/');
    await runScript(page, { userscript: true });
    await expect(panel(page).getByRole('button', { name: 'Expand' })).toHaveText('+');
  });

  test('game page starts minimized for userscript users', async ({ page }) => {
    await page.goto('https://fitgirl-repacks.site/example-game/');
    await runScript(page, { userscript: true });
    await expect(panel(page).locator('.panel.min')).toBeVisible();
    await expect(panel(page).locator('.badge')).toHaveText(`${PARTS.length + OPTIONAL.length}/${PARTS.length + OPTIONAL.length}`);
  });

  test('home page with several posts: nothing for userscript, a hint in the console', async ({ page }) => {
    await page.goto('https://fitgirl-repacks.site/');
    await runScript(page, { userscript: true });
    await expect(panel(page)).toHaveCount(0);
    await page.evaluate(() => { delete window.GM_info; delete window.__digrab; });
    await runScript(page);
    await expect(panel(page).locator('.note.warn')).toContainText('game page');
  });

  test('drag, click and shift+click selection', async ({ page }) => {
    await page.goto('https://paste.fitgirl-repacks.site/?abc#key');
    await runScript(page);
    const p = panel(page);
    const rows = p.locator('label.item');
    await p.getByRole('button', { name: 'None', exact: true }).click();
    const state = async () => (await rows.locator('input').evaluateAll((els) => els.map((e) => (e.checked ? 1 : 0)))).join('');

    // drag from row 2 to row 4 with a real mouse
    const box = async (i) => rows.nth(i).boundingBox();
    const b1 = await box(1), b3 = await box(3);
    await page.mouse.move(b1.x + 40, b1.y + b1.height / 2);
    await page.mouse.down();
    await page.mouse.move(b3.x + 40, b3.y + b3.height / 2, { steps: 8 });
    await page.mouse.up();
    expect(await state()).toBe('011100');

    await rows.nth(5).click();
    expect(await state()).toBe('011101');
    await rows.nth(1).click();
    expect(await state()).toBe('001101');

    // shift+click on the box: everything between the last clicked row and this one
    await p.getByRole('button', { name: 'None', exact: true }).click();
    await rows.nth(0).click();
    await rows.nth(3).locator('input').click({ modifiers: ['Shift'] });
    expect(await state()).toBe('111100');
    await expect(p.getByRole('button', { name: 'Get direct links (4)' })).toBeVisible();

    // shift+click on the name works the same (the label must not lose the Shift key)
    await p.getByRole('button', { name: 'None', exact: true }).click();
    await rows.nth(1).locator('.name').click();
    await rows.nth(4).locator('.name').click({ modifiers: ['Shift'] });
    expect(await state()).toBe('011110');

    // and dragging that starts on a name
    await p.getByRole('button', { name: 'None', exact: true }).click();
    const n2 = await rows.nth(2).locator('.name').boundingBox(), n5 = await rows.nth(5).locator('.name').boundingBox();
    await page.mouse.move(n2.x + n2.width / 2, n2.y + n2.height / 2);
    await page.mouse.down();
    await page.mouse.move(n5.x + n5.width / 2, n5.y + n5.height / 2, { steps: 10 });
    await page.mouse.up();
    expect(await state()).toBe('001111');
  });

  test('"Get direct links" opens fuckingfast with the selected parts', async ({ page }) => {
    await page.goto('https://paste.fitgirl-repacks.site/?abc#key');
    await page.evaluate(() => { window.__opened = []; window.open = (u) => { window.__opened.push(u); return {}; }; });
    await runScript(page, { userscript: true });
    const p = panel(page);
    await p.getByRole('button', { name: 'None', exact: true }).click();
    await p.locator('label.item').nth(0).click();
    await p.locator('label.item').nth(2).click();
    await p.getByRole('button', { name: 'Get direct links (2)' }).click();
    const [opened] = await page.evaluate(() => window.__opened);
    const url = new URL(opened);
    expect(url.origin + url.pathname).toBe(`https://fuckingfast.co/${PARTS[0].id}`);
    const sent = JSON.parse(decodeURIComponent(url.hash.slice('#digrab='.length)));
    expect(sent.links).toEqual([ffLink(PARTS[0]), ffLink(PARTS[2])]);
    expect(sent.nonce).toMatch(/^[a-z0-9]{8,}$/);
  });
});

test.describe('fuckingfast side', () => {
  test('resolves every part, skips the ad and saves the run in Recent', async ({ page }) => {
    const parts = PARTS.slice(0, 3);
    const list = [...parts.map(ffLink), `https://fuckingfast.co/${REMOVED_ID}#Example_Game_--_fitgirl-repacks.site_--_.part99.rar`];
    await page.goto(hashUrl(list));
    await runScript(page, { userscript: true });
    await pressStart(page);
    const p = panel(page);

    await expect(p.locator('.note')).toContainText('of 4 done', { timeout: 45_000 });
    await expect(p.locator('.dot.ok')).toHaveCount(3);
    await expect(p.locator('.item').last()).toContainText('File removed');

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('digrab:history')));
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ game: 'Example Game', total: 4, ok: 3 });
    expect(saved[0].links).toEqual(parts.map((x) => dlLink(x.id)));
    expect(new URL(page.url()).hash).toBe(''); // the list is removed from the address bar
  });

  test('rate limit (HTTP 429): pauses, halves the parts at a time and still finishes', async ({ page }) => {
    await mockSites(page, { limited: rateLimiter({ from: 3, count: 3 }) });
    const parts = PARTS.slice(0, 5);
    await page.goto(hashUrl(parts.map(ffLink)));
    await runScript(page, { userscript: true, config: { ...FAST, concurrency: 4 } });
    await pressStart(page);
    const p = panel(page);
    await expect(p.locator('.note.warn')).toContainText('rate limiting', { timeout: 20_000 });
    await expect(p.locator('.note')).toContainText('Finished', { timeout: 45_000 });
    await expect(p.locator('.dot.ok')).toHaveCount(parts.length);
    await expect(p.locator('.dot.fail')).toHaveCount(0);
    expect(Number(await p.locator('select').inputValue())).toBeLessThan(4);
  });

  test('Recent lists earlier runs and can be cleared', async ({ page }) => {
    await page.goto('https://fuckingfast.co/');
    await page.evaluate((links) => localStorage.setItem('digrab:history', JSON.stringify([
      { id: 1, at: Date.now(), game: 'Example Game', total: 6, ok: 6, links },
    ])), PARTS.map((x) => dlLink(x.id)));
    await runScript(page);
    const p = panel(page);
    await expect(p.locator('.hist .item')).toHaveCount(1);
    await expect(p.locator('.hist .item')).toContainText('6 of 6 links');
    await p.getByRole('button', { name: 'Clear', exact: true }).click();
    await expect(p.locator('.hist')).toContainText('Links you grab show up here.');
    expect(await page.evaluate(() => localStorage.getItem('digrab:history'))).toBeNull();
  });
});

test('Portuguese interface follows the browser language', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'pt-BR' });
  const page = await context.newPage();
  await mockSites(page);
  await page.goto('https://paste.fitgirl-repacks.site/?abc#key');
  await runScript(page);
  await expect(panel(page).locator('.note').first()).toHaveText(`${PARTS.length} partes do FuckingFast. Marque as que você quer baixar.`);
  await context.close();
});

test('Recent also shows up on the FitGirl page that started the run', async ({ page }) => {
  await page.goto('https://fitgirl-repacks.site/example-game/');
  await runScript(page, { config: FAST });
  const p = panel(page);
  await p.getByRole('button', { name: 'None', exact: true }).click();
  await p.locator('label.item').nth(0).click();
  await p.locator('label.item').nth(1).click();

  const popupPromise = page.waitForEvent('popup');
  await p.getByRole('button', { name: 'Get direct links (2)' }).click();
  const ff = await popupPromise;
  await ff.waitForLoadState('domcontentloaded');
  await runScript(ff, { userscript: true, config: FAST });
  await expect(panel(ff).locator('.note')).toContainText('Finished', { timeout: 30_000 });

  await expect(p.locator('.note.ok').last()).toContainText('Links ready: 2 of 2');
  await expect(p.locator('details.recent')).toHaveAttribute('open', '');
  await expect(p.locator('details.recent .hist .item')).toHaveCount(1);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('digrab:history')));
  expect(saved[0].links).toEqual([dlLink(PARTS[0].id), dlLink(PARTS[1].id)]);
});

test.describe('Recent on FitGirl pages', () => {
  test('empty: one "Recent" title, a hint, no leftovers', async ({ page }) => {
    await page.goto('https://fitgirl-repacks.site/example-game/');
    await runScript(page);
    const p = panel(page);
    await p.locator('details.recent > summary').click();
    await expect(p.locator('details.recent')).toContainText('Links you grab show up here.');
    expect((await p.locator('details.recent').innerText()).match(/Recent/g)).toHaveLength(1);
  });

  test('filled: lists the run with copy and .txt', async ({ page }) => {
    await page.goto('https://fitgirl-repacks.site/example-game/');
    await page.evaluate((links) => localStorage.setItem('digrab:history', JSON.stringify([
      { id: 7, at: Date.now(), game: 'Example Game', total: 6, ok: 5, links },
    ])), PARTS.slice(0, 5).map((x) => dlLink(x.id)));
    await runScript(page);
    const p = panel(page);
    await p.locator('details.recent > summary').click();
    await expect(p.locator('details.recent .hist .item')).toContainText('5 of 6 links');
    await expect(p.locator('details.recent').getByRole('button', { name: 'Clear' })).toBeVisible();
  });
});

test.describe('demo mode', () => {
  test('#digrab-demo runs a full simulated run without touching any site', async ({ page }) => {
    const hits = [];
    page.on('request', (r) => { if (/fuckingfast\.co\/demo|dl\.fuckingfast/.test(r.url())) hits.push(r.url()); });
    await page.goto('https://paste.fitgirl-repacks.site/#digrab-demo'); // works on any supported page
    await runScript(page, { config: FAST });
    const p = panel(page);
    await expect(p.locator('.badge.demo')).toHaveText('Demo');
    await expect(p.locator('.demo-frame iframe').first()).toBeVisible(); // part page drawn like the real frames
    await expect(p.locator('.demo-frame.att')).toBeVisible({ timeout: 15_000 });            // the check moment (part 4); Turnstile is blocked here, so it carries on alone
    await expect(p.locator('.note.warn')).toContainText('rate limiting', { timeout: 15_000 }); // the simulated 429 (part 7)
    await expect(p.locator('.note')).toContainText('Finished', { timeout: 45_000 });
    await expect(p.locator('.dot.ok')).toHaveCount(12);
    expect(hits).toEqual([]);
    expect(await page.evaluate(() => localStorage.getItem('digrab:history'))).toBeNull(); // demo runs are not saved
    expect(new URL(page.url()).hash).toBe('');
  });

  test('the check moment renders Turnstile inside the part page with the official test sitekey', async ({ page }) => {
    // A local stand-in for Cloudflare's api.js: records the render call and passes on click.
    await page.route('https://challenges.cloudflare.com/turnstile/v0/api.js*', (r) => r.fulfill({
      contentType: 'text/javascript',
      body: `window.turnstile = { render(el, o) {
        parent.__ts = (parent.__ts || []).concat([{ sitekey: o.sitekey, size: o.size, theme: o.theme, inPartPage: el.id === 'ts' }]);
        el.textContent = 'turnstile widget';
        el.addEventListener('click', () => o.callback('XXXX.DUMMY.TOKEN.XXXX'));
        return 'w1';
      } };`,
    }));
    await page.goto('https://fuckingfast.co/#digrab-demo');
    await runScript(page, { config: FAST });
    const p = panel(page);
    await expect(p.locator('.demo-frame.att')).toBeVisible({ timeout: 15_000 });
    const widget = page.frameLocator('#digrab >> .demo-frame.att iframe').locator('#ts');
    await expect(widget).toHaveText('turnstile widget', { timeout: 10_000 });
    expect(await page.evaluate(() => window.__ts)).toEqual([{ sitekey: '3x00000000000000000000FF', size: 'compact', theme: 'light', inPartPage: true }]);
    await widget.click();
    await expect(p.locator('.demo-frame.att')).toHaveCount(0);
    await expect(p.locator('.note')).toContainText('Finished', { timeout: 45_000 });
  });
});

test.describe('motion', () => {
  test('panel enters with the shared easing; reduced motion turns animations off', async ({ page }) => {
    await page.goto('https://paste.fitgirl-repacks.site/?abc#key');
    await runScript(page);
    const anim = () => panel(page).locator('.panel').evaluate((el) => getComputedStyle(el).animationName);
    expect(await anim()).toBe('panel-in');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await anim()).toBe('none');
  });
});

test.describe('review fixes', () => {
  test('the pause countdown updates the note without replaying its animation', async ({ page }) => {
    await mockSites(page, { limited: rateLimiter({ from: 2, count: 3 }) });
    await page.goto(hashUrl(PARTS.slice(0, 3).map(ffLink)));
    await runScript(page, { userscript: true, config: { ...FAST, backoff429: 8000, backoffMax: 10_000 } });
    await pressStart(page);
    const p = panel(page);
    const note = p.locator('.note').first();
    await expect(note).toContainText('rate limiting', { timeout: 15_000 });
    // Let the entrance animation of the warning itself finish (it may start a frame later),
    // then count: no tick of the countdown may start another one.
    await note.evaluate(async (el) => {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      await Promise.all(el.getAnimations().map((a) => a.finished));
      window.__starts = 0;
      el.addEventListener('animationstart', () => { window.__starts++; });
    });
    const first = await note.innerText();
    await expect(note).not.toHaveText(first, { timeout: 3000 }); // the seconds changed
    expect(await page.evaluate(() => window.__starts)).toBe(0);
  });

  test('demo part pages keep their look under a CSP that blocks inline styles', async ({ page }) => {
    await page.route('https://paste.fitgirl-repacks.site/**', (r) => r.fulfill({
      contentType: 'text/html',
      headers: { 'content-security-policy': "default-src 'none'; style-src 'self'; script-src 'self' 'unsafe-eval'" },
      body: '<!doctype html><html><head><title>paste</title></head><body></body></html>',
    }));
    await page.goto('https://paste.fitgirl-repacks.site/#digrab-demo');
    await runScript(page, { config: FAST, viaEvaluate: true });
    const title = page.frameLocator('#digrab >> .demo-frame iframe').first().getByText('FUCKINGFAST', { exact: true });
    await expect(title).toHaveCSS('font-size', '30px');
    await expect(title).toHaveCSS('font-weight', '700');
  });

  test('a closed frames area is inert and hidden from assistive tech', async ({ page }) => {
    await page.goto('https://paste.fitgirl-repacks.site/#digrab-demo');
    await runScript(page, { config: FAST });
    const box = panel(page).locator('.framesbox');
    await expect(box).toHaveClass(/open/);
    expect(await box.evaluate((el) => el.inert)).toBe(false);
    await expect(panel(page).locator('.note')).toContainText('Finished', { timeout: 45_000 });
    await expect(box).not.toHaveClass(/open/);
    expect(await box.evaluate((el) => [el.inert, el.getAttribute('aria-hidden')])).toEqual([true, 'true']);
  });
});

test.describe('accessibility', () => {
  // WCAG relative luminance contrast, from computed colors.
  const contrast = (page, sel, fgProp, bgProp) => panel(page).locator(sel).first().evaluate((el, [fp, bp]) => {
    const rgb = (v) => v.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
    const lum = (c) => { const [r, g, b] = c.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const cs = getComputedStyle(el);
    const panelBg = getComputedStyle(el.getRootNode().querySelector('.panel')).backgroundColor;
    const [a, b] = [lum(rgb(cs[fp])), lum(rgb(bp === 'panel' ? panelBg : cs[bp]))].sort((x, y) => y - x);
    return (a + 0.05) / (b + 0.05);
  }, [fgProp, bgProp]);

  test('contrast: primary button text >= 4.5:1, field borders >= 3:1', async ({ page }) => {
    await page.goto('https://paste.fitgirl-repacks.site/?abc#key');
    await runScript(page);
    expect(await contrast(page, '.btn.primary', 'color', 'backgroundColor')).toBeGreaterThanOrEqual(4.5);
    expect(await contrast(page, 'input[type=text]', 'borderTopColor', 'panel')).toBeGreaterThanOrEqual(3);
  });

  test('names, roles and status messages', async ({ page }) => {
    await page.goto('https://paste.fitgirl-repacks.site/?abc#key');
    await runScript(page);
    const p = panel(page);
    await expect(p.getByRole('region', { name: 'Digrab' })).toBeVisible();
    await expect(p.getByRole('textbox', { name: /Filter/ })).toBeVisible();
    await expect(p.getByRole('status').first()).toContainText('FuckingFast parts');
  });

  test('keyboard: Tab reaches the list, focus is visible, finished rows copy with Enter', async ({ page }) => {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {}); // Chromium only
    await page.goto(hashUrl(PARTS.slice(0, 2).map(ffLink)));
    await runScript(page, { userscript: true, config: FAST });
    await pressStart(page);
    const p = panel(page);
    await expect(p.locator('.note.ok')).toBeVisible({ timeout: 30_000 });
    const row = p.locator('.list .item').first();
    await expect(row).toHaveAttribute('role', 'button');
    const focused = () => row.evaluate((el) => el.getRootNode().activeElement === el);
    for (let i = 0; i < 40 && !(await focused()); i++) await page.keyboard.press('Tab');
    expect(await focused()).toBe(true);
    expect(await row.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
    await page.keyboard.press('Enter');
    if (test.info().project.name === 'chromium') { // the only engine where a test can read the clipboard
      await expect(row.locator('.st')).toHaveText('Link copied');
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(dlLink(PARTS[0].id));
    } else {
      await expect(row.locator('.st')).toHaveText(/Link copied|Couldn’t copy/);
    }
  });
});
