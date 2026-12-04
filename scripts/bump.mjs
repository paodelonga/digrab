// Starts a release: sets the version in the userscript header and package.json and
// turns the CHANGELOG "Unreleased" section into the new version.
// Usage: npm run bump -- 2.3.0
import fs from 'node:fs';

const version = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(version || '')) {
  console.error('usage: npm run bump -- X.Y.Z');
  process.exit(2);
}
const file = (p) => new URL(`../${p}`, import.meta.url);
const edit = (p, fn) => fs.writeFileSync(file(p), fn(fs.readFileSync(file(p), 'utf8')));

edit('ff-grabber.user.js', (s) => s.replace(/^(\/\/ @version\s+)\S+$/m, `$1${version}`));
edit('package.json', (s) => s.replace(/"version": "[^"]+"/, `"version": "${version}"`));
edit('package-lock.json', (s) => s.replace(/("name": "ff-grabber",\s*"version": )"[^"]+"/g, `$1"${version}"`));

const today = new Date().toISOString().slice(0, 10);
edit('CHANGELOG.md', (s) => {
  const prev = s.match(/^## \[(\d+\.\d+\.\d+)\]/m)?.[1];
  if (!/^## \[Unreleased\]/m.test(s)) throw new Error('CHANGELOG.md has no "## [Unreleased]" section');
  return s
    .replace(/^## \[Unreleased\]\n/m, `## [Unreleased]\n\n## [${version}] - ${today}\n`)
    .replace(/^\[Unreleased\]: .*$/m,
      `[Unreleased]: https://github.com/paodelonga/ff-grabber/compare/v${version}...HEAD\n` +
      `[${version}]: https://github.com/paodelonga/ff-grabber/compare/v${prev}...v${version}`);
});

console.log(`Version set to ${version}. Next:
  npm run verify
  git commit -am "v${version}"
  git tag -s v${version} -m "v${version}"
  git push origin main v${version}     # the Release workflow publishes it`);
