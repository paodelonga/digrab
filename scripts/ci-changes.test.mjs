// Unit tests for the CI fast path (node --test). Run with: npm run test:unit
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { needsFullCi, decide } from './ci-changes.mjs';

const full = (files) => needsFullCi(files).full;

test('docs and images only: fast path', () => {
  assert.equal(full(['README.md', 'README.pt-BR.md', 'docs/usage.md', 'assets/banner.svg', 'LICENSE']), false);
  assert.equal(full(['.github/ISSUE_TEMPLATE/bug.yml', 'CHANGELOG.md']), false);
});

test('any code, test, script, package or workflow: full CI', () => {
  for (const f of ['ff-grabber.user.js', 'tests/review.spec.mjs', 'scripts/check.mjs', 'package.json',
    'package-lock.json', '.github/workflows/ci.yml', 'playwright.config.js', 'eslint.config.js']) {
    assert.equal(full(['README.md', f]), true, f);
  }
});

test('a file nobody listed runs the full CI', () => {
  assert.equal(full(['something-new.cfg']), true);
  assert.equal(full(['docs.md.js']), true); // looks like docs, is code
});

test('no files, odd events, missing base or a git failure: full CI', () => {
  assert.equal(full([]), true);
  const diff = () => ['README.md'];
  assert.equal(decide({ event: 'workflow_dispatch', base: 'a', head: 'b', diff }).full, true);
  assert.equal(decide({ event: 'push', base: '0000000000000000000000000000000000000000', head: 'b', diff }).full, true);
  assert.equal(decide({ event: 'push', base: '', head: 'b', diff }).full, true);
  assert.equal(decide({ event: 'push', base: 'a', head: 'b', diff: () => { throw new Error('bad object'); } }).full, true);
  assert.equal(decide({ event: 'pull_request', base: 'a', head: 'b', diff }).full, false);
});
