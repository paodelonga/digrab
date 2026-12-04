// Records the demo mode (#ffgrab-demo) to a .webm, for checking motion or making README media.
// Usage: node scripts/demo-video.mjs [outDir] [locale]   (default: screens/, pt-BR)
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import { mockSites, runScript } from '../tests/fixtures.mjs';

const out = process.argv[2] || 'screens';
const locale = process.argv[3] || 'pt-BR';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const size = { width: 1000, height: 760 };
const context = await browser.newContext({ locale, viewport: size, recordVideo: { dir: out, size } });
await mockSites(context);
const page = await context.newPage();
await page.goto('https://fuckingfast.co/#ffgrab-demo');
await runScript(page, { userscript: true });
await page.locator('#ff-grabber .note.ok').waitFor({ timeout: 60_000 });
await page.waitForTimeout(1500);
const video = page.video();
await context.close();
await browser.close();
console.log(await video.path());
