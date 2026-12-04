// Static checks for ff-grabber.user.js: userscript header, version, i18n parity.
// Usage: node scripts/check.mjs [--tag vX.Y.Z]
import fs from 'node:fs';
import vm from 'node:vm';

const SRC = fs.readFileSync(new URL('../ff-grabber.user.js', import.meta.url), 'utf8');
const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const lock = JSON.parse(fs.readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'));
const errors = [];
const fail = (msg) => errors.push(msg);

// ---- header -----------------------------------------------------------------
const header = SRC.match(/^\/\/ ==UserScript==\n([\s\S]*?)\n\/\/ ==\/UserScript==/);
if (!header) {
  fail('missing // ==UserScript== header at the top of the file');
} else {
  const meta = {};
  for (const line of header[1].split('\n')) {
    const m = line.match(/^\/\/ @(\S+)\s*(.*)$/);
    if (m) (meta[m[1]] ||= []).push(m[2].trim());
  }
  for (const key of ['name', 'namespace', 'version', 'description', 'author', 'license',
    'homepageURL', 'supportURL', 'updateURL', 'downloadURL', 'match', 'grant', 'run-at', 'noframes']) {
    if (!meta[key]) fail(`header is missing @${key}`);
  }
  const version = meta.version?.[0];
  if (version && !/^\d+\.\d+\.\d+$/.test(version)) fail(`@version "${version}" is not X.Y.Z`);
  if (version && version !== pkg.version) fail(`@version ${version} differs from package.json version ${pkg.version}`);
  for (const v of [lock.version, lock.packages?.['']?.version]) {
    if (version && v !== version) fail(`package-lock.json version ${v} differs from @version ${version}`);
  }

  const tagArg = process.argv.indexOf('--tag');
  const tag = tagArg > 0 ? (process.argv[tagArg + 1] ?? '') : process.env.RELEASE_TAG;
  if (tagArg > 0 && !tag) fail('--tag needs a value, e.g. --tag v2.5.0');
  if (tag && tag.replace(/^v/, '') !== version) fail(`tag ${tag} does not match @version ${version}`);

  // Updates come from the latest release, never straight from main (a release has passed CI and the tag checks).
  const raw = 'https://github.com/paodelonga/ff-grabber/releases/latest/download/ff-grabber.user.js';
  for (const key of ['updateURL', 'downloadURL']) {
    if (meta[key]?.[0] !== raw) fail(`@${key} should be ${raw}`);
  }
  const expectedMatches = ['https://fitgirl-repacks.site/*', 'https://paste.fitgirl-repacks.site/*', 'https://fuckingfast.co/*'];
  for (const m of expectedMatches) if (!meta.match?.includes(m)) fail(`@match ${m} is missing`);
  for (const m of meta.match || []) if (!expectedMatches.includes(m)) fail(`unexpected @match ${m}`);
  if (meta.grant?.[0] !== 'none') fail('@grant should be none (the script uses no GM_* APIs)');
  // Some managers read @include, others @match: both lists must say the same.
  if ((meta.include || []).join() !== (meta.match || []).join()) fail('@include and @match should list the same sites');
  console.log(`header ok: ${meta.name?.[0] ?? '(no @name)'} ${version}`);
}

// ---- i18n: every key exists in both languages, with the same type and parameters ----
// STRINGS is evaluated for real (in an empty sandbox), so any quoting style or arrow
// form is read correctly; nothing else of the script runs.
const start = SRC.indexOf('const STRINGS = {');
const stop = SRC.indexOf('\n  };', start);
let STRINGS = null;
try {
  STRINGS = vm.runInNewContext(`(${SRC.slice(start + 'const STRINGS = '.length, stop + 4).trim().replace(/;$/, '')})`, {}, { timeout: 1000 });
} catch (e) { fail(`could not evaluate STRINGS: ${e.message}`); }
if (STRINGS) {
  const { en = {}, pt = {} } = STRINGS;
  const kind = (v) => (typeof v === 'function' ? `function(${v.length})` : typeof v);
  if (Object.keys(en).length < 10) fail(`could not read the English strings (found ${Object.keys(en).length})`);
  for (const key of Object.keys(en)) {
    if (!(key in pt)) fail(`i18n: "${key}" is missing in pt`);
    else if (kind(en[key]) !== kind(pt[key])) fail(`i18n: "${key}" is ${kind(en[key])} in en but ${kind(pt[key])} in pt`);
  }
  for (const key of Object.keys(pt)) if (!(key in en)) fail(`i18n: "${key}" is missing in en`);
  // Every T.key the code uses must exist (a typo would print "undefined" in the panel).
  const used = new Set([...SRC.matchAll(/\bT\.(\w+)/g)].map((m) => m[1]));
  for (const key of used) if (!(key in en)) fail(`i18n: T.${key} is used but not defined`);
  for (const key of Object.keys(en)) if (!used.has(key)) fail(`i18n: "${key}" is defined but never used`);
  console.log(`i18n ok: ${Object.keys(en).length} strings in en and pt, all used`);
}

// ---- design system: colours live only in the token block at the top of CSS -------
{
  const css = SRC.slice(SRC.indexOf('const CSS = `'), SRC.indexOf('`;', SRC.indexOf('const CSS = `')));
  const tokensEnd = css.indexOf('\n    }', css.indexOf(':host {'));
  const rest = css.slice(tokensEnd).split('\n');
  const raw = rest.filter((l) => /#[0-9a-f]{3,8}\b|rgba?\(/i.test(l) && !/\/\* white: the part page's own background \*\/|\.pf iframe \{/.test(l));
  for (const l of raw) fail(`design system: raw colour outside the tokens: ${l.trim().slice(0, 100)}`);
  const js = SRC.slice(SRC.indexOf('`;', SRC.indexOf('const CSS = `')));
  const drawn = js.slice(js.indexOf('function drawPartPage'), js.indexOf('function renderTurnstileIn'));
  const jsHex = js.replace(drawn, '').match(/['"`]#[0-9a-f]{3,8}['"`]/gi) || [];
  for (const h of jsHex) fail(`design system: colour ${h} set from JS; use a class and a token`);
  console.log('design system ok: colours only in tokens');
}

// ---- leftovers that should never ship ---------------------------------------
if (/\bdebugger\b/.test(SRC)) fail('remove the debugger statement');
if (/console\.log\(/.test(SRC)) fail('remove console.log calls');
// replaceChildren() prints null/false as text; everything goes through fill(), which skips them.
if ((SRC.match(/\.replaceChildren\(/g) || []).length !== 1) fail('use fill(el, ...) instead of el.replaceChildren(...)');

if (errors.length) {
  console.error(`\n${errors.length} problem(s):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('all checks passed');
