// Fake versions of the three sites the script runs on, served through page.route().
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// FFGRAB_SCRIPT runs the tests against another copy (e.g. an older release, to prove a test fails there).
export const SCRIPT = process.env.FFGRAB_SCRIPT || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'ff-grabber.user.js');

const GAME = 'Example_Game_--_fitgirl-repacks.site_--_';
export const PARTS = Array.from({ length: 6 }, (_, i) => ({
  id: `id${String(i + 1).padStart(2, '0')}abcdef`,
  file: `${GAME}.part${String(i + 1).padStart(2, '0')}.rar`,
}));
export const OPTIONAL = [{ id: 'optbonus0001', file: 'fg-optional-bonus-content.bin' }];
export const REMOVED_ID = 'gone00000000';
// Part pages with special behaviour, for the error paths.
export const FLAKY_ID = 'flaky0000001';     // the first request ends without an answer (htmx timeout)
export const CHALLENGE_ID = 'challenge001'; // a Cloudflare check that never clears by itself
export const LIMITGO_ID = 'limitgo00001'; // the /go request answers 429 with Retry-After once, then works
export const TWOCHECK_ID = 'twocheck0001'; // a Cloudflare check, then a page where nothing answers
export const ODD_ID = (n) => `oddpage${String(n).padStart(5, '0')}`; // no download button (site changed)
export const ffLink = (p) => `https://fuckingfast.co/${p.id}#${p.file}`;
export const dlLink = (id) => `https://dl.fuckingfast.co/dl/token-${id}`;

const html = (title, body) =>
  `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title></head><body>${body}</body></html>`;
const anchors = (items) => items.map((p) => `<a href="${ffLink(p)}">${p.file}</a><br>`).join('\n');

// A FitGirl paste after PrivateBin has decrypted it.
const pastePage = html('FitGirl-Repacks.Site Official Pastebin',
  `<div id="prettymessage"><h2>Download links</h2>${anchors(PARTS)}</div>`);

// A FitGirl game page: one post, FuckingFast links inside a spoiler, plus a DataNodes list.
const gamePage = html('Example Game',
  `<article><h1 class="entry-title">Example Game: Deluxe Edition</h1>
   <div class="su-spoiler-content"><a href="https://datanodes.to/xyz/${PARTS[0].file}">DataNodes</a></div>
   <div class="su-spoiler-content">${anchors([...PARTS, ...OPTIONAL])}</div></article>`);

// The FitGirl home page lists several posts.
const homePage = html('FitGirl Repacks',
  `<article><h1 class="entry-title">Game A</h1>${anchors(PARTS.slice(0, 2))}</article>
   <article><h1 class="entry-title">Game B</h1>${anchors(PARTS.slice(2, 4))}</article>`);

// A fuckingfast part page with a tiny stand-in for htmx: the first click opens an ad
// (window.open), the second sends the request and answers with HX-Redirect, like the real site.
const partPage = (id, file) => html(file, `
  <h1>FUCKINGFAST</h1><p>${file}</p>
  <a class="link-button" hx-post="/f/${id}/go" href="#">DOWNLOAD</a>
  <script>
    let clicks = 0;
    const host = parent; // kept now: once the frame is removed, parent no longer points here
    document.querySelector('[hx-post]').addEventListener('click', (e) => {
      e.preventDefault();
      if (++clicks === 1) { window.open('https://ads.example.com/landing'); return; }
      const el = e.currentTarget;
      el.dispatchEvent(new CustomEvent('htmx:beforeRequest', { bubbles: true }));
      setTimeout(() => {
        const xhr = { status: 200, responseText: '',
          getResponseHeader: (n) => (n === 'HX-Redirect' ? '${dlLink(id)}' : null) };
        const ev = new CustomEvent('htmx:beforeOnLoad', { bubbles: true, cancelable: true, detail: { xhr } });
        if (el.dispatchEvent(ev)) { // only if nobody cancelled it: tell the test, then follow it
          try { host.__notCancelled = (host.__notCancelled || 0) + 1; } catch { /* other origin */ }
          location.href = '${dlLink(id)}';
        }
      }, 150);
    });
  </script>`);

// First request: htmx gives up (timeout) and only fires afterRequest. Next one works.
const flakyPage = (id, file) => html(file, `
  <h1>FUCKINGFAST</h1><p>${file}</p>
  <a class="link-button" hx-post="/f/${id}/go" href="#">DOWNLOAD</a>
  <script>
    let clicks = 0;
    document.querySelector('[hx-post]').addEventListener('click', (e) => {
      e.preventDefault();
      const el = e.currentTarget;
      clicks++;
      el.dispatchEvent(new CustomEvent('htmx:beforeRequest', { bubbles: true }));
      if (clicks <= 2) { setTimeout(() => el.dispatchEvent(new CustomEvent('htmx:afterRequest', { bubbles: true })), 100); return; }
      setTimeout(() => {
        const xhr = { status: 200, responseText: '', getResponseHeader: (n) => (n === 'HX-Redirect' ? '${dlLink(id)}' : null) };
        el.dispatchEvent(new CustomEvent('htmx:beforeOnLoad', { bubbles: true, cancelable: true, detail: { xhr } }));
      }, 100);
    });
  </script>`);
const challengePage = html('Just a moment...', '<p>Checking your browser</p>');
const twoCheckPage = html('Just a moment...', '<p>Checking</p><script>setTimeout(() => { location.href = "/stuckpage001"; }, 2500);</script>');
const stuckPage = html('stuck.part01.rar', '<h1>FUCKINGFAST</h1><a class="link-button" hx-post="/f/stuck/go" href="#">DOWNLOAD</a>');
const limitGoPage = (id, file) => html(file, `
  <h1>FUCKINGFAST</h1><p>${file}</p>
  <a class="link-button" hx-post="/f/${id}/go" href="#">DOWNLOAD</a>
  <script>
    document.querySelector('[hx-post]').addEventListener('click', (e) => {
      e.preventDefault();
      const el = e.currentTarget;
      el.dispatchEvent(new CustomEvent('htmx:beforeRequest', { bubbles: true }));
      const xhr = { status: 429, responseText: 'rate limited',
        getResponseHeader: (n) => (n === 'Retry-After' ? '3' : null) };
      setTimeout(() => el.dispatchEvent(new CustomEvent('htmx:beforeOnLoad', { bubbles: true, cancelable: true, detail: { xhr } })), 50);
    });
  </script>`);
const oddPage = html('Maintenance', '<h1>We will be back soon</h1>');
const removedPage = html('File not found', '<h1>404</h1><p>File not found or deleted.</p>');
const blankFF = html('FUCKINGFAST', '<h1>FUCKINGFAST</h1>');

// The N-th..M-th part page loaded in a frame answers HTTP 429 "rate limited", like the real
// site. Only part frames count (not the top page, a favicon or another tab), so both engines
// see the same sequence.
export function rateLimiter({ from = 3, count = 3 } = {}) {
  let n = 0;
  return () => { n++; return n >= from && n < from + count; };
}
const inFrame = (req) => { try { return !!req.frame().parentFrame(); } catch { return false; } };

// `target` can be a page or a whole browser context (then new tabs are mocked too).
export async function mockSites(target, { limited = () => false } = {}) {
  const page = target;
  let limitGoServed = 0;
  await page.route('https://paste.fitgirl-repacks.site/**', (r) => r.fulfill({ contentType: 'text/html', body: pastePage }));
  await page.route('https://fitgirl-repacks.site/**', (r) => {
    const url = new URL(r.request().url());
    r.fulfill({ contentType: 'text/html', body: url.pathname === '/' ? homePage : gamePage });
  });
  await page.route('https://fuckingfast.co/**', (r) => {
    const id = new URL(r.request().url()).pathname.slice(1);
    if (id === REMOVED_ID) return r.fulfill({ status: 404, contentType: 'text/html', body: removedPage });
    if (id === FLAKY_ID) return r.fulfill({ contentType: 'text/html', body: flakyPage(id, 'flaky.part01.rar') });
    if (id === TWOCHECK_ID) return r.fulfill({ status: 403, contentType: 'text/html', body: twoCheckPage });
    if (id === 'stuckpage001') return r.fulfill({ contentType: 'text/html', body: stuckPage });
    if (id === LIMITGO_ID) return r.fulfill({ contentType: 'text/html', body: limitGoServed++ ? partPage(id, 'lim.part01.rar') : limitGoPage(id, 'lim.part01.rar') });
    if (id === CHALLENGE_ID) return r.fulfill({ status: 403, contentType: 'text/html', body: challengePage });
    if (id.startsWith('oddpage')) return r.fulfill({ contentType: 'text/html', body: oddPage });
    const part = [...PARTS, ...OPTIONAL].find((p) => p.id === id);
    if (part && inFrame(r.request()) && limited()) return r.fulfill({ status: 429, contentType: 'text/plain', body: 'rate limited' });
    r.fulfill({ contentType: 'text/html', body: part ? partPage(part.id, part.file) : blankFF });
  });
  // Neither the ad nor the file must ever load.
  await page.route('https://ads.example.com/**', (r) => r.abort());
  await page.route('https://dl.fuckingfast.co/**', (r) => r.abort());
  await page.route('https://challenges.cloudflare.com/**', (r) => r.abort()); // tests stay offline
}

// Load the script the way Tampermonkey (userscript: true) or the console would.
export const FAST = { firstClick: 50, secondClick: 150, backoff429: 600, backoffMax: 1200 };

// `viaEvaluate` runs the script the way a userscript manager does on pages whose CSP
// forbids inline <script> (addScriptTag would be blocked there).
export async function runScript(page, { userscript = false, config = null, viaEvaluate = false } = {}) {
  if (userscript) await page.evaluate(() => { window.GM_info = { script: { name: 'FF Grabber' } }; });
  if (config) await page.evaluate((c) => { window.__ffgrabTestConfig = c; }, config);
  if (viaEvaluate) await page.evaluate(fs.readFileSync(SCRIPT, 'utf8'));
  else await page.addScriptTag({ path: SCRIPT });
}

export const panel = (page) => page.locator('#ff-grabber');

// The visible text of every FF Grabber panel on the page must never show JS leftovers
// such as "null", "undefined", "NaN" or "[object Object]".
export async function panelText(page) {
  return page.evaluate(() => [...document.querySelectorAll('#ff-grabber')]
    .map((h) => h.shadowRoot.querySelector('.panel')?.innerText || '').join('\n'));
}
export const LEAK_RE = /\b(null|undefined|NaN)\b|\[object /;

// Everything a user or a screen reader can get from the panels, hidden parts included:
// all text, tooltips, accessible names, the tab title and the pill.
export async function allPanelText(page) {
  return page.evaluate(() => {
    const out = [document.title];
    for (const host of document.querySelectorAll('div')) {
      const root = host.shadowRoot;
      if (!root || !root.querySelector('.panel, .pill')) continue;
      for (const el of root.querySelectorAll('*')) {
        if (el.childElementCount === 0 && el.textContent) out.push(el.textContent);
        for (const a of ['title', 'aria-label', 'placeholder']) if (el.getAttribute(a)) out.push(el.getAttribute(a));
      }
    }
    return out.join('\n');
  });
}

// Open fuckingfast with a list in the address, the way a link from anywhere would.
export const hashUrl = (links, extra = {}) =>
  `https://fuckingfast.co/${PARTS[0].id}#ffgrab=${encodeURIComponent(JSON.stringify(Object.keys(extra).length ? { links, ...extra } : links))}`;
// Such a list waits for Start (no FitGirl tab confirmed it); tests press it like a user.
// (Releases before 2.5 started such lists by themselves; with FFGRAB_SCRIPT pointing at one,
// there is nothing to press and the test goes on, so it fails only on the behaviour it checks.)
export async function pressStart(page) {
  const btn = page.locator('#ff-grabber').getByRole('button', { name: /^(Start|Iniciar)$/ });
  if (process.env.FFGRAB_SCRIPT && !(await btn.isVisible().catch(() => false))) return;
  await btn.click();
}
