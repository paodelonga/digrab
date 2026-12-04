// Starts a release: sets the version in the userscript header, package.json and
// package-lock.json, and turns the CHANGELOG "Unreleased" section into the new version.
// Usage: npm run bump -- 2.5.0
// It refuses (and changes nothing) when the version is not newer than the last one,
// is already in the CHANGELOG, or when "Unreleased" has no entries.
import fs from 'node:fs';

const version = process.argv[2];
const die = (msg, code = 1) => { console.error(msg); process.exit(code); };
if (!/^\d+\.\d+\.\d+$/.test(version || '')) die('usage: npm run bump -- X.Y.Z', 2);

const file = (p) => new URL(`../${p}`, import.meta.url);
const read = (p) => fs.readFileSync(file(p), 'utf8').replace(/\r\n/g, '\n');
const newer = (a, b) => { const [x, y] = [a, b].map((v) => v.split('.').map(Number)); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; };

// Check everything first, write only when all is well.
const changelog = read('CHANGELOG.md');
if (!/^## \[Unreleased\]$/m.test(changelog)) die('CHANGELOG.md has no "## [Unreleased]" section');
if (changelog.includes(`## [${version}]`)) die(`CHANGELOG.md already has a section for ${version}`);
const unreleased = changelog.split(/^## \[Unreleased\]$/m)[1].split(/^## \[|^\[[^\]]+\]: /m)[0].trim();
if (!unreleased) die('the "Unreleased" section of CHANGELOG.md is empty: write the changes first');
const prev = changelog.match(/^## \[(\d+\.\d+\.\d+)\]/m)?.[1];
if (prev && newer(version, prev) <= 0) die(`${version} is not newer than the last release ${prev}`);

// Local date: the day the maintainer actually releases (UTC is already tomorrow in the evening in Brazil).
const d = new Date();
const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const repo = 'https://github.com/paodelonga/ff-grabber';
const write = (p, s) => fs.writeFileSync(file(p), s);

write('ff-grabber.user.js', read('ff-grabber.user.js').replace(/^(\/\/ @version\s+)\S+$/m, `$1${version}`));
write('package.json', read('package.json').replace(/"version": "[^"]+"/, `"version": "${version}"`));
write('package-lock.json', read('package-lock.json').replace(/("name": "ff-grabber",\s*"version": )"[^"]+"/g, `$1"${version}"`));
write('CHANGELOG.md', changelog
  .replace(/^## \[Unreleased\]\n/m, `## [Unreleased]\n\n## [${version}] - ${today}\n`)
  .replace(/^\[Unreleased\]: .*$/m,
    `[Unreleased]: ${repo}/compare/v${version}...HEAD\n` +
    `[${version}]: ${prev ? `${repo}/compare/v${prev}...v${version}` : `${repo}/releases/tag/v${version}`}`));

console.log(`Version set to ${version}. Next (see CONTRIBUTING.md, "Releasing"):
  npm run verify
  git commit -am "chore(release): v${version}"      # on a release branch, then PR and CI
  # merge it into main with a merge commit (CONTRIBUTING.md, "Releasing"), then:
  git tag -s v${version} -m "v${version}" main
  git push origin v${version}                       # the Release workflow publishes it`);
