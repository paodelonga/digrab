// Prints the CHANGELOG.md section for one version (used as the GitHub release notes).
// Usage: node scripts/changelog.mjs 2.2.0
import fs from 'node:fs';

const version = process.argv[2];
if (!version) {
  console.error('usage: node scripts/changelog.mjs <version>');
  process.exit(2);
}
const text = fs.readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const start = text.indexOf(`## [${version}]`);
if (start < 0) {
  console.error(`CHANGELOG.md has no "## [${version}]" section`);
  process.exit(1);
}
const rest = text.slice(start).split('\n').slice(1);
const end = rest.findIndex((l) => l.startsWith('## [') || /^\[[^\]]+\]: /.test(l));
const body = (end < 0 ? rest : rest.slice(0, end)).join('\n').trim();
if (!body) {
  console.error(`the "## [${version}]" section of CHANGELOG.md is empty: no release notes`);
  process.exit(1);
}
const install = 'https://github.com/paodelonga/ff-grabber/releases/latest/download/ff-grabber.user.js';
console.log(`${body}\n\n**Install or update:** ${install}`);
