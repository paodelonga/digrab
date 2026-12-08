// The Digrab symbol in the panel and on the small button.
import { test, expect } from '@playwright/test';
import { mockSites, runScript, panel, panelText, LEAK_RE } from './fixtures.mjs';

const GAME_PAGE = 'https://fitgirl-repacks.site/example-game/';
const DIGRAB_BLUE = 'rgb(37, 99, 235)';

test.beforeEach(async ({ context }) => { await mockSites(context); });
test.afterEach(async ({ page }) => { expect(await panelText(page)).not.toMatch(LEAK_RE); });

async function openGamePagePanel(page) {
  await page.goto(GAME_PAGE);
  await runScript(page, { userscript: true });
}

test('the minimized title bar shows the symbol', async ({ page }) => {
  await openGamePagePanel(page);
  await expect(panel(page).locator('.body')).toBeHidden();
  await expect(panel(page).locator('.head .mark')).toBeVisible();
});

test('the symbol is decoration: assistive technology skips it', async ({ page }) => {
  await openGamePagePanel(page);
  await expect(panel(page).locator('.head .mark')).toHaveAttribute('aria-hidden', 'true');
});

test('the symbol tile is painted in Digrab Blue', async ({ page }) => {
  await openGamePagePanel(page);
  await expect(panel(page).locator('.head .mark-tile')).toHaveCSS('fill', DIGRAB_BLUE);
});

test('a click on the symbol opens a minimized panel', async ({ page }) => {
  await openGamePagePanel(page);
  await expect(panel(page).locator('.body')).toBeHidden();
  await panel(page).locator('.head .mark').click();
  await expect(panel(page).locator('.body')).toBeVisible();
});

test('the small button shows the symbol and is still named Digrab', async ({ page }) => {
  await page.goto('https://fuckingfast.co/');
  await runScript(page, { userscript: true });
  const smallButton = page.getByRole('button', { name: 'Digrab', exact: true });
  await expect(smallButton.locator('.mark')).toBeVisible();
});

test('a click on the symbol of the small button opens the panel', async ({ page }) => {
  await page.goto('https://fuckingfast.co/');
  await runScript(page, { userscript: true });
  await page.locator('.pill .mark').click();
  await expect(panel(page).locator('textarea')).toBeVisible();
});
