// Unit tests for the CI mode decision (node --test). Run with: npm run test:unit
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { needsFullCi, passedBefore, decide, ACTIONS_APP_ID } from './ci-changes.mjs';

const full = (files) => needsFullCi(files).full;
const SHA = 'abc1234def5678abc1234def5678abc1234def56';
const ok = { name: 'Checks and tests', app: { id: ACTIONS_APP_ID }, status: 'completed', conclusion: 'success' };
const docsDiff = () => ['README.md'];
const codeDiff = () => ['ff-grabber.user.js'];
const mode = (o) => decide({ event: 'push', ref: 'refs/heads/main', sha: SHA, base: 'a', head: 'b', diff: codeDiff, ...o }).mode;

test('docs and images only: docs mode', () => {
  assert.equal(full(['README.md', 'README.pt-BR.md', 'docs/usage.md', 'assets/banner.svg', 'LICENSE']), false);
  assert.equal(full(['.github/ISSUE_TEMPLATE/bug.yml', 'CHANGELOG.md']), false);
  assert.equal(decide({ event: 'pull_request', base: 'a', head: 'b', diff: docsDiff }).mode, 'docs');
});

test('any code, test, script, package or workflow: full CI', () => {
  for (const f of ['ff-grabber.user.js', 'tests/review.spec.mjs', 'scripts/check.mjs', 'package.json',
    'package-lock.json', '.github/workflows/ci.yml', 'playwright.config.js', 'eslint.config.js']) {
    assert.equal(full(['README.md', f]), true, f);
  }
  assert.equal(decide({ event: 'pull_request', base: 'a', head: 'b', diff: codeDiff }).mode, 'full');
});

test('a file nobody listed runs the full CI', () => {
  assert.equal(full(['something-new.cfg']), true);
  assert.equal(full(['docs.md.js']), true); // looks like docs, is code
});

test('no files, odd events, missing base or a git failure: full CI', () => {
  assert.equal(full([]), true);
  assert.equal(decide({ event: 'workflow_dispatch', base: 'a', head: 'b', diff: docsDiff }).mode, 'full');
  assert.equal(decide({ event: 'schedule', ref: 'refs/heads/main', base: '', head: 'b', diff: docsDiff }).mode, 'full');
  assert.equal(decide({ event: 'push', base: '0000000000000000000000000000000000000000', head: 'b', diff: docsDiff }).mode, 'full');
  assert.equal(decide({ event: 'push', base: '', head: 'b', diff: docsDiff }).mode, 'full');
  assert.equal(decide({ event: 'push', base: 'a', head: 'b', diff: () => { throw new Error('bad object'); } }).mode, 'full');
});

test('a push to main of a commit that already passed the check: verified', () => {
  assert.equal(mode({ checkRuns: () => [ok] }), 'verified');
  // the run of this very push is still in progress among them
  assert.equal(mode({ checkRuns: () => [{ ...ok, status: 'in_progress', conclusion: null }, ok] }), 'verified');
});

test('only a successful "Checks and tests" from GitHub Actions counts', () => {
  assert.equal(passedBefore([ok]), true);
  assert.equal(passedBefore([{ ...ok, conclusion: 'failure' }]), false);
  assert.equal(passedBefore([{ ...ok, conclusion: 'cancelled' }]), false);
  assert.equal(passedBefore([{ ...ok, status: 'in_progress', conclusion: null }]), false);
  assert.equal(passedBefore([{ ...ok, name: 'ci / Checks and tests' }]), false);
  assert.equal(passedBefore([{ ...ok, app: { id: 1 } }]), false); // another app can't vouch for a commit
  assert.equal(passedBefore([{ ...ok, app: undefined }]), false);
  assert.equal(passedBefore([]), false);
  assert.equal(passedBefore(undefined), false);
});

test('no earlier check, or the API failing: the normal rule decides', () => {
  assert.equal(mode({ checkRuns: () => [] }), 'full');
  assert.equal(mode({ checkRuns: () => [], diff: docsDiff }), 'docs');
  assert.equal(mode({ checkRuns: () => { throw new Error('HTTP 502'); } }), 'full');
  assert.equal(mode({ checkRuns: null }), 'full');
});

test('verified only on pushes to main: never for tags, pull requests or other branches', () => {
  const checkRuns = () => [ok];
  assert.equal(mode({ ref: 'refs/tags/v2.5.0', checkRuns, diff: docsDiff }), 'full');
  assert.equal(decide({ event: 'push', ref: 'refs/tags/v2.5.0', sha: SHA, base: '', head: SHA, diff: docsDiff, checkRuns }).mode, 'full');
  assert.equal(mode({ event: 'pull_request', ref: 'refs/pull/7/merge', checkRuns }), 'full');
  assert.equal(mode({ ref: 'refs/heads/feature', checkRuns }), 'full');
  assert.equal(mode({ event: 'schedule', checkRuns }), 'full');
});
