// Digrab had another name before 3.0.0 (tests/legacy-names.mjs), and nothing carries over from
// it: every old name is ignored. Each test fails if the script still answers to one of them.
import { test, expect } from '@playwright/test';
import { mockSites, runScript, panel, panelText, LEAK_RE, PARTS, ffLink, dlLink } from './fixtures.mjs';
import { LEGACY_NAMES } from './legacy-names.mjs';

// Time the page gets to react to something it should ignore.
const IGNORED_INPUT_SETTLE_MS = 1_000;
const FITGIRL_ORIGIN = 'https://fitgirl-repacks.site';

const savedRun = Object.freeze({
  id: 1,
  at: Date.now(),
  game: 'Example Game',
  total: 1,
  ok: 1,
  links: [dlLink(PARTS[0].id)],
});

test.beforeEach(async ({ context }) => { await mockSites(context); });
test.afterEach(async ({ context }) => {
  for (const openPage of context.pages()) {
    if (!openPage.isClosed()) expect(await panelText(openPage)).not.toMatch(LEAK_RE);
  }
});

test('Recent saved under the old storage key is not shown', async ({ page }) => {
  await page.goto('https://fuckingfast.co/');
  await page.evaluate(({ storageKey, run }) => localStorage.setItem(storageKey, JSON.stringify([run])),
    { storageKey: LEGACY_NAMES.historyStorageKey, run: savedRun });
  await runScript(page);
  await expect(panel(page).locator('textarea')).toBeVisible();
  await expect(panel(page).locator('.hist .item')).toHaveCount(0);
});

test('a list in the address under the old key is not loaded', async ({ page }) => {
  const oldListHash = LEGACY_NAMES.listHashKey + encodeURIComponent(JSON.stringify([ffLink(PARTS[0])]));
  await page.goto(`https://fuckingfast.co/${PARTS[0].id}#${oldListHash}`);
  await runScript(page);
  await expect(panel(page).locator('textarea')).toBeVisible();
  await expect(panel(page).locator('.list .item')).toHaveCount(0);
});

test('the old demo address does not start the demo', async ({ page }) => {
  await page.goto(`https://fuckingfast.co/${LEGACY_NAMES.demoHash}`);
  await runScript(page, { userscript: true });
  // The demo check runs before the pill is drawn and returns early: the pill means no demo.
  await expect(page.getByRole('button', { name: 'Digrab' })).toBeVisible();
});

test('a finished run sent with the old message type is ignored', async ({ page }) => {
  await page.goto(`${FITGIRL_ORIGIN}/example-game/`);
  await runScript(page); // console mode: the game page panel opens expanded
  const fitgirlPanel = panel(page);
  await fitgirlPanel.getByRole('button', { name: 'None', exact: true }).click();
  await fitgirlPanel.locator('label.item').first().click();

  const fuckingfastPagePromise = page.waitForEvent('popup');
  await fitgirlPanel.getByRole('button', { name: 'Get direct links (1)' }).click();
  const fuckingfastPage = await fuckingfastPagePromise;
  await fuckingfastPage.waitForLoadState('domcontentloaded');
  await fuckingfastPage.evaluate(({ type, run, origin }) => window.opener.postMessage({ type, entry: run }, origin),
    { type: LEGACY_NAMES.runMessageType, run: savedRun, origin: FITGIRL_ORIGIN });

  await page.waitForTimeout(IGNORED_INPUT_SETTLE_MS);
  await expect(fitgirlPanel.locator('details.recent .hist .item')).toHaveCount(0);
});
