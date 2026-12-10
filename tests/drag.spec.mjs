// Dragging over the part list: every row the drag covers is flipped from the state it had when
// the button went down, and the list scrolls when the drag reaches its edges.
import { test, expect } from '@playwright/test';
import { mockSites, runScript, panel, panelText, allPanelText, LEAK_RE } from './fixtures.mjs';

const PART_COUNT = 30; // more rows than the list shows at once
const NAME_OFFSET_PX = 40; // how far into a row the pointer goes: on the file name
const BEYOND_EDGE_PX = 60;
const MOVE_STEPS = 8;
const SCROLL_PAUSE_MS = 300;
const SLIVER_PX = 6; // how much of a cut-off row still shows
const NUDGE_PX = 6; // enough to leave that row, not the strip that scrolls
const WHEEL_DELTA_PX = 200; // one wheel turn: a few rows

const partNumber = (number) => String(number).padStart(2, '0');
const longPaste = `<!doctype html><meta charset="utf-8"><div id="prettymessage">${Array.from({ length: PART_COUNT }, (_, index) => {
  const file = `Example_Game_--_fitgirl-repacks.site_--_.part${partNumber(index + 1)}.rar`;
  return `<a href="https://fuckingfast.co/long${partNumber(index + 1)}abcdef#${file}">${file}</a><br>`;
}).join('')}</div>`;

test.beforeEach(async ({ context, page }) => {
  await mockSites(context);
  await page.route('https://paste.fitgirl-repacks.site/**', (route) => route.fulfill({ contentType: 'text/html', body: longPaste }));
  await page.goto('https://paste.fitgirl-repacks.site/?abc#key');
  await runScript(page);
  await panel(page).getByRole('button', { name: 'None', exact: true }).click();
});

test.afterEach(async ({ page }) => {
  expect(await panelText(page)).not.toMatch(LEAK_RE);
  expect(await allPanelText(page)).not.toMatch(LEAK_RE);
});

const rows = (page) => panel(page).locator('label.item');
const list = (page) => panel(page).locator('.list');
const scrollTop = (page) => list(page).evaluate((element) => element.scrollTop);

// Turns the wheel over the pointer. Chromium applies the scroll when it draws the next frame, and a busy headless
// Chromium can leave that frame undrawn until something asks for one, so this asks for one.
async function turnWheel(page, deltaY) {
  await page.mouse.wheel(0, deltaY);
  await page.evaluate(() => new Promise((resolve) => { requestAnimationFrame(() => resolve()); }));
}

// The numbers of the ticked parts, as "1-6,14-20".
async function ticked(page) {
  const states = await rows(page).locator('input').evaluateAll((boxes) => boxes.map((box) => box.checked));
  const ranges = [];
  states.forEach((isTicked, index) => {
    if (!isTicked) return;
    const last = ranges.at(-1);
    if (last && last[1] === index) last[1] = index + 1;
    else ranges.push([index + 1, index + 1]);
  });
  return ranges.map(([from, to]) => (from === to ? `${from}` : `${from}-${to}`)).join(',');
}

async function pointOn(page, number) {
  const box = await rows(page).nth(number - 1).boundingBox();
  return { x: box.x + NAME_OFFSET_PX, y: box.y + box.height / 2 };
}

async function pressOn(page, number) {
  const point = await pointOn(page, number);
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
}

async function moveTo(page, number, steps = MOVE_STEPS) {
  const point = await pointOn(page, number);
  await page.mouse.move(point.x, point.y, { steps });
}

async function drag(page, from, to) {
  await pressOn(page, from);
  await moveTo(page, to);
  await page.mouse.up();
}

// Lets the whole list show, so a long drag needs no scrolling.
const showEveryRow = async (page) => {
  await page.setViewportSize({ width: 1280, height: 1400 });
  await list(page).evaluate((element) => { element.style.maxHeight = 'none'; });
};

async function listEdges(page) {
  const box = await list(page).boundingBox();
  return { x: box.x + NAME_OFFSET_PX, top: box.y, bottom: box.y + box.height };
}

test('each drag flips the rows it covers and leaves the others as they were', async ({ page }) => {
  await showEveryRow(page);
  await drag(page, 1, 6);
  await drag(page, 14, 20);
  expect(await ticked(page)).toBe('1-6,14-20');
  await drag(page, 20, 3);
  expect(await ticked(page)).toBe('1-2,7-13');
  await expect(panel(page).getByRole('button', { name: 'Get direct links (9)' })).toBeVisible();
});

test('coming back in the same drag restores the rows it no longer covers', async ({ page }) => {
  await pressOn(page, 3);
  await moveTo(page, 7);
  expect(await ticked(page)).toBe('3-7');
  await moveTo(page, 4);
  expect(await ticked(page)).toBe('3-4');
  await moveTo(page, 1); // past the row the drag started on
  expect(await ticked(page)).toBe('1-3');
  await moveTo(page, 3);
  expect(await ticked(page)).toBe('3');
  await page.mouse.up();
  expect(await ticked(page)).toBe('3');
});

test('a fast drag covers the rows it jumps over', async ({ page }) => {
  await pressOn(page, 1);
  await moveTo(page, 6, 1);
  await page.mouse.up();
  expect(await ticked(page)).toBe('1-6');
});

test('a drag leaves the rows the filter hides alone', async ({ page }) => {
  const filter = panel(page).getByRole('textbox', { name: /Filter/ });
  await filter.fill('part02');
  await rows(page).nth(1).click();
  await filter.fill('part0'); // parts 1-9
  await drag(page, 1, 5);
  await filter.fill('');
  expect(await ticked(page)).toBe('1,3-5');
  await filter.fill('5.rar'); // parts 5, 15 and 25
  await drag(page, 5, 25);
  await filter.fill('');
  expect(await ticked(page)).toBe('1,3-4,15,25');
});

test('dragging below the list scrolls it and covers the rows that come into view', async ({ page }) => {
  const edges = await listEdges(page);
  await pressOn(page, 2);
  await page.mouse.move(edges.x, edges.bottom + BEYOND_EDGE_PX, { steps: MOVE_STEPS });
  await expect.poll(() => ticked(page)).toBe(`2-${PART_COUNT}`);
  await page.mouse.up();
});

test('dragging above the list scrolls it back up', async ({ page }) => {
  await list(page).evaluate((element) => { element.scrollTop = element.scrollHeight; });
  const edges = await listEdges(page);
  await pressOn(page, PART_COUNT - 1);
  await page.mouse.move(edges.x, edges.top - BEYOND_EDGE_PX, { steps: MOVE_STEPS });
  await expect.poll(() => ticked(page)).toBe(`1-${PART_COUNT - 1}`);
  expect(await scrollTop(page)).toBe(0);
  await page.mouse.up();
});

test('resting on the bottom edge of the list scrolls it too', async ({ page }) => {
  const edges = await listEdges(page);
  await pressOn(page, 2);
  await page.mouse.move(edges.x, edges.bottom - 3, { steps: MOVE_STEPS });
  await expect.poll(() => ticked(page)).toBe(`2-${PART_COUNT}`);
  await page.mouse.up();
});

test('scrolling with the wheel during a drag covers the new rows', async ({ page }) => {
  await pressOn(page, 2);
  await moveTo(page, 5);
  await turnWheel(page, WHEEL_DELTA_PX);
  await expect.poll(() => scrollTop(page)).toBeGreaterThan(0);
  await expect.poll(() => ticked(page)).toMatch(/^2-(1\d)$/);
  await page.mouse.up();
});

test('a click on a row at the edge, with a shaky hand, does not scroll', async ({ page }) => {
  const edges = await listEdges(page);
  await page.mouse.move(edges.x, edges.bottom - 3);
  await page.mouse.down();
  await page.mouse.move(edges.x + 2, edges.bottom - 2);
  await page.waitForTimeout(SCROLL_PAUSE_MS);
  await page.mouse.up();
  expect(await scrollTop(page)).toBe(0);
  expect(await ticked(page)).toMatch(/^\d+$/); // that one row, nothing else
});

test('after the button is released the list stops scrolling and ignores the pointer', async ({ page }) => {
  const edges = await listEdges(page);
  await pressOn(page, 2);
  await page.mouse.move(edges.x, edges.bottom + BEYOND_EDGE_PX, { steps: MOVE_STEPS });
  await expect.poll(() => scrollTop(page)).toBeGreaterThan(0);
  await page.mouse.up();
  await list(page).evaluate((element) => { element.scrollTop = 0; }); // room to move, if anything still scrolls
  const tickedAtRelease = await ticked(page);
  await page.waitForTimeout(SCROLL_PAUSE_MS);
  await page.mouse.move(edges.x, edges.top + 40, { steps: MOVE_STEPS });
  expect({ scroll: await scrollTop(page), ticked: await ticked(page) }).toEqual({ scroll: 0, ticked: tickedAtRelease });
});

// Scrolls the list so that only a sliver of one row shows at its top or bottom edge.
const leaveSliver = (page, number, edge) => list(page).evaluate((element, { index, edge, sliver }) => {
  const shown = element.getBoundingClientRect();
  const row = element.children[index].getBoundingClientRect();
  element.scrollTop += edge === 'top' ? row.bottom - shown.top - sliver : row.top - shown.top - element.clientHeight + sliver;
}, { index: number - 1, edge, sliver: SLIVER_PX });

for (const { edge, direction, inward } of [{ edge: 'top', direction: 'down', inward: 1 }, { edge: 'bottom', direction: 'up', inward: -1 }]) {
  test(`dragging ${direction} from a cut-off row at the ${edge} does not scroll the other way`, async ({ page }) => {
    await leaveSliver(page, 12, edge);
    const edges = await listEdges(page);
    const start = await scrollTop(page);
    const pressY = edges[edge] + inward * (SLIVER_PX / 2);
    await page.mouse.move(edges.x, pressY);
    await page.mouse.down();
    await page.mouse.move(edges.x, pressY + inward * NUDGE_PX, { steps: 3 });
    await page.waitForTimeout(SCROLL_PAUSE_MS);
    await page.mouse.up();
    expect(await scrollTop(page)).toBe(start);
    expect(await ticked(page)).toBe(inward === 1 ? '12-13' : '11-12');
  });
}

test('a panel minimized during a drag ends it', async ({ page }) => {
  await panel(page).getByRole('button', { name: 'Collapse' }).focus();
  await pressOn(page, 8);
  await moveTo(page, 10);
  const point = await pointOn(page, 10);
  await page.keyboard.press('Enter');
  await expect(panel(page).locator('.panel.min')).toBeVisible();
  await page.mouse.move(point.x + 3, point.y + 1);
  await page.mouse.up();
  expect(await ticked(page)).toBe('8-10');
});

test('a context menu during a drag ends it', async ({ page }) => {
  await pressOn(page, 2);
  await moveTo(page, 4);
  await page.mouse.down({ button: 'right' });
  await moveTo(page, 7);
  await page.mouse.up({ button: 'right' });
  await page.mouse.up();
  expect(await ticked(page)).toBe('2-4');
});

test('the keyboard still toggles one part after a drag', async ({ page }) => {
  await drag(page, 1, 3);
  await rows(page).nth(1).locator('input').press('Space');
  expect(await ticked(page)).toBe('1,3');
});
