// Static checks for ff-grabber.user.js: userscript header, version, i18n parity.
// Usage: node scripts/check.mjs [--tag vX.Y.Z]
import fs from 'node:fs';

const SRC = fs.readFileSync(new URL('../ff-grabber.user.js', import.meta.url), 'utf8');
const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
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

  const tagArg = process.argv.indexOf('--tag');
  const tag = tagArg > 0 ? process.argv[tagArg + 1] : process.env.RELEASE_TAG;
  if (tag && tag.replace(/^v/, '') !== version) fail(`tag ${tag} does not match @version ${version}`);

  const raw = 'https://raw.githubusercontent.com/paodelonga/ff-grabber/main/ff-grabber.user.js';
  for (const key of ['updateURL', 'downloadURL']) {
    if (meta[key]?.[0] !== raw) fail(`@${key} should be ${raw}`);
  }
  const expectedMatches = ['https://fitgirl-repacks.site/*', 'https://paste.fitgirl-repacks.site/*', 'https://fuckingfast.co/*'];
  for (const m of expectedMatches) if (!meta.match?.includes(m)) fail(`@match ${m} is missing`);
  for (const m of meta.match || []) if (!expectedMatches.includes(m)) fail(`unexpected @match ${m}`);
  if (meta.grant?.[0] !== 'none') fail('@grant should be none (the script uses no GM_* APIs)');
  console.log(`header ok: ${meta.name[0]} ${version}`);
}

// ---- i18n: every key exists in both languages, with the same parameters -------
const block = SRC.slice(SRC.indexOf('const STRINGS = {'), SRC.indexOf('const T = STRINGS'));
const section = (lang) => {
  const start = block.indexOf(`    ${lang}: {`);
  const end = block.indexOf('\n    },', start);
  return block.slice(start, end);
};
const parse = (text) => {
  const out = new Map();
  for (const m of text.matchAll(/(\w+):\s*(\(([^)]*)\)\s*=>|'|`)/g)) {
    if (!out.has(m[1])) out.set(m[1], m[3] ?? null);
  }
  return out;
};
const pt = parse(section('pt'));
const en = parse(section('en'));
if (en.size < 10) fail(`could not read the English strings (found ${en.size})`);
for (const [key, params] of en) {
  if (!pt.has(key)) fail(`i18n: "${key}" is missing in pt`);
  else if (pt.get(key) !== params) fail(`i18n: "${key}" takes (${params}) in en but (${pt.get(key)}) in pt`);
}
for (const key of pt.keys()) if (!en.has(key)) fail(`i18n: "${key}" is missing in en`);
console.log(`i18n ok: ${en.size} strings in en and pt`);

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
