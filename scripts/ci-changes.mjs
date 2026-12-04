// Decides whether a change needs the full CI (browser tests) or only the static checks.
// The rule is an allow list: the fast path is taken only when EVERY changed file is
// documentation or an image. Code, tests, scripts, packages, workflows and any file
// nobody thought of run the full CI. When in doubt (no base commit, a tag, a manual run,
// git failing), the answer is always "full".
//
// In CI: reads EVENT, BASE, HEAD from the environment and writes full=true|false to
// $GITHUB_OUTPUT. Locally: node scripts/ci-changes.mjs <base> [head]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const DOCS_ONLY = [
  /\.md$/i,                           // README, CHANGELOG, CONTRIBUTING, SECURITY, docs pages
  /^docs\//,                          // the docs folder (pages, images)
  /^assets\//,                        // README images, banner
  /^LICENSE$/,
  /^\.github\/ISSUE_TEMPLATE\//,
  /^\.github\/PULL_REQUEST_TEMPLATE/,
];

export function needsFullCi(files) {
  if (!files.length) return { full: true, why: 'no changed files found' };
  const other = files.filter((f) => !DOCS_ONLY.some((re) => re.test(f)));
  return other.length
    ? { full: true, why: `${other.length} file(s) outside docs/images, e.g. ${other.slice(0, 3).join(', ')}` }
    : { full: false, why: `only docs/images changed (${files.length} file(s))` };
}

export function decide({ event, base, head, diff }) {
  if (!['push', 'pull_request'].includes(event)) return { full: true, why: `event "${event}" always runs everything` };
  if (!base || /^0+$/.test(base)) return { full: true, why: 'no base commit (new branch or first push)' };
  let files;
  try { files = diff(base, head); } catch (e) { return { full: true, why: `git diff failed: ${e.message.split('\n')[0]}` }; }
  return needsFullCi(files);
}

const gitDiff = (base, head) => execFileSync('git', ['diff', '--name-only', `${base}...${head}`], { encoding: 'utf8' })
  .split('\n').filter(Boolean);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const local = process.argv[2];
  const r = decide({
    event: local ? 'push' : (process.env.EVENT || ''),
    base: local || process.env.BASE,
    head: process.argv[3] || process.env.HEAD || 'HEAD',
    diff: gitDiff,
  });
  console.log(`${r.full ? 'full CI' : 'fast path'}: ${r.why}`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `full=${r.full}\n`);
}
