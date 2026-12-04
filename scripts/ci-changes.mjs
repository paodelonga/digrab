// Decides how much of the CI a commit needs. Three modes:
//   verified -> a push to main of a commit that already passed "Checks and tests" (main only
//               moves to commits that passed it on their pull request), so nothing runs again
//   docs     -> every changed file is documentation or an image: static checks only
//   full     -> everything, browser tests included
// Tags (the Release workflow), the weekly run and manual runs are always full. When in doubt
// (no base commit, an unknown event, git or the GitHub API failing) the answer is full, or
// for a push to main, the normal docs/full rule.
//
// In CI: reads EVENT, REF, SHA, BASE, HEAD, REPO from the environment and writes
// mode=verified|docs|full to $GITHUB_OUTPUT. Locally: node scripts/ci-changes.mjs <base> [head]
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

// The required check on main, and the GitHub Actions app that must have reported it.
export const CHECK_NAME = 'Checks and tests';
export const ACTIONS_APP_ID = 15368;

export function needsFullCi(files) {
  if (!files.length) return { full: true, why: 'no changed files found' };
  const other = files.filter((f) => !DOCS_ONLY.some((re) => re.test(f)));
  return other.length
    ? { full: true, why: `${other.length} file(s) outside docs/images, e.g. ${other.slice(0, 3).join(', ')}` }
    : { full: false, why: `only docs/images changed (${files.length} file(s))` };
}

// True when one of these check runs (GitHub API, commits/{sha}/check-runs) is a successful
// "Checks and tests" reported by GitHub Actions.
export function passedBefore(checkRuns) {
  return (checkRuns || []).some((r) => r && r.name === CHECK_NAME && r.app?.id === ACTIONS_APP_ID && r.conclusion === 'success');
}

export function decide({ event, ref, sha, base, head, diff, checkRuns }) {
  if (ref?.startsWith('refs/tags/')) return { mode: 'full', why: 'a tag (release) always runs everything' };
  if (!['push', 'pull_request'].includes(event)) return { mode: 'full', why: `event "${event}" always runs everything` };
  if (ref === 'refs/heads/main' && sha && checkRuns) {
    try {
      if (passedBefore(checkRuns(sha))) return { mode: 'verified', why: `${sha.slice(0, 7)} already passed "${CHECK_NAME}"` };
    } catch (e) {
      console.log(`could not read the checks of ${sha}: ${e.message.split('\n')[0]}`);
    }
  }
  if (!base || /^0+$/.test(base)) return { mode: 'full', why: 'no base commit (new branch or first push)' };
  let files;
  try { files = diff(base, head); } catch (e) { return { mode: 'full', why: `git diff failed: ${e.message.split('\n')[0]}` }; }
  const r = needsFullCi(files);
  return { mode: r.full ? 'full' : 'docs', why: r.why };
}

const gitDiff = (base, head) => execFileSync('git', ['diff', '--name-only', `${base}...${head}`], { encoding: 'utf8' })
  .split('\n').filter(Boolean);

const apiCheckRuns = (repo) => (sha) => JSON.parse(execFileSync('gh',
  ['api', `repos/${repo}/commits/${sha}/check-runs?check_name=${encodeURIComponent(CHECK_NAME)}&filter=all&per_page=100`],
  { encoding: 'utf8' })).check_runs;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const local = process.argv[2];
  const env = process.env;
  const r = decide({
    event: local ? 'push' : (env.EVENT || ''),
    ref: local ? '' : env.REF,
    sha: env.SHA,
    base: local || env.BASE,
    head: process.argv[3] || env.HEAD || 'HEAD',
    diff: gitDiff,
    checkRuns: !local && env.REPO ? apiCheckRuns(env.REPO) : null,
  });
  console.log(`${r.mode}: ${r.why}`);
  if (env.GITHUB_OUTPUT) fs.appendFileSync(env.GITHUB_OUTPUT, `mode=${r.mode}\n`);
}
