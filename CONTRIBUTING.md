# Contributing

The script is a single file, `ff-grabber.user.js`, with no runtime dependencies. Node is only needed for the checks and tests.

## Setup

```bash
npm ci
npx playwright install chromium firefox
```

## Checks

```bash
npm run verify
```

That runs the same checks CI runs (plus `npm run test:unit`, the unit tests of the scripts):

- `npm run check`: userscript header (required keys, `@version` equal in the script, `package.json` and `package-lock.json`, `@match` and `@include`, install URLs) and the translations (`STRINGS` is evaluated: every key in English and Portuguese, with the same parameters, and every `T.key` the code uses exists).
- `npm run lint`: ESLint.
- `npm test`: Playwright in Chromium and Firefox. The FitGirl paste, a game page and fuckingfast part pages are served from local fixtures (`tests/fixtures.mjs`), so the tests never reach the real sites or Cloudflare. The part pages copy the real flow: the first click opens an ad, the second answers with `HX-Redirect`.

Every test also fails if any panel, in any tab, shows `null`, `undefined`, `NaN` or `[object`, hidden parts, tooltips, accessible names and the tab title included. In CI a test that only passes on its retry fails the build.

Before a release, look at the panels too: `npm run screens -- screens pt-BR firefox` (locale `pt-BR` or `en-US`, engine `chromium` or `firefox`) saves a screenshot of each of its 13 states into `screens/`: the minimized bar with a long title, the game page, the paste with Recent, a list waiting for Start, running, stopped and finished with a failure (the widest footer), the rate-limit pause, finished, a Cloudflare check, the demo captcha, the input view with Recent, and a 360 px window. Check both languages in both engines. `npm run demo-video` records the demo mode (`#ffgrab-demo`) to check motion: transitions should be smooth, with no jumps in the panel height.

A test for a fix should fail without the fix. `FFGRAB_SCRIPT` runs the tests against another copy of the script, for example the last release:

```bash
git show v2.4.0:ff-grabber.user.js > /tmp/old.user.js
FFGRAB_SCRIPT=/tmp/old.user.js npx playwright test tests/review.spec.mjs --project=chromium --retries=0
```

CI (`.github/workflows/ci.yml`) is one job, *Checks and tests*, that only runs what a commit needs (`scripts/ci-changes.mjs` decides):

- **docs**: every changed file is Markdown, `docs/`, `assets/`, `LICENSE` or an issue/PR template, so the checks, lint and unit tests run and the browser tests don't. Any other file, or one nobody listed, runs everything.
- **full**: the checks, then the browser tests in Chromium and Firefox. Tags (releases), the weekly Monday run, manual runs and anything the script can't tell run full.
- **verified**: a push to `main` of a commit that already passed *Checks and tests* (the merge commit CI checked on the pull request) runs nothing again.

The cheap checks run first, so a lint error stops the job before the browsers are installed. A new push to a pull request cancels the run it replaces.

Interface text lives in `STRINGS` in the script. Add every new string to both `en` and `pt`.

## Releasing

Changes go through a branch and a pull request; commits follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) and are signed.

Repository rules (rulesets): every commit on `main` must be signed and must have passed CI (the *Checks and tests* check); `main` can't be force-pushed or deleted, and version tags (`v*`) can't be moved or deleted. Releases are immutable: once published, a release and its script can't change, so a fix always ships as a new version. Security problems go through [private reporting](SECURITY.md).

Pull requests land with a merge commit ("Merge branch …"), so `main` shows which commits came in together and each commit keeps its author's signature. On GitHub use *Create a merge commit* (the only method enabled). Locally, so the merge commit carries your own signature, let CI check that exact commit first:

```bash
git fetch origin && git switch -c merge/my-branch origin/main
git merge --no-ff -S my-branch -m "Merge branch 'my-branch'"
git push origin merge/my-branch:my-branch   # the PR branch moves to the merge commit; CI runs on it
# when CI is green:
git switch main && git merge --ff-only merge/my-branch && git push origin main
```

1. Write what changed under `## [Unreleased]` in `CHANGELOG.md`.
2. `npm run bump -- X.Y.Z` sets the version in the script header, `package.json`, `package-lock.json` and the changelog. It refuses an empty "Unreleased", a version that is not newer, or one already in the changelog.
3. `npm run verify`
4. Commit on a release branch, open a pull request and let CI pass:

   ```bash
   git commit -am "chore(release): vX.Y.Z"
   ```

5. Merge it into `main` as above (merge commit, CI green on it), then tag that commit, signed, and push the tag:

   ```bash
   git tag -s vX.Y.Z -m "vX.Y.Z" main
   git push origin vX.Y.Z
   ```

The Release workflow runs the checks again, makes sure the tag matches `@version` and sits on `main`, and publishes the GitHub release with the changelog section as notes and `ff-grabber.user.js` attached. Tampermonkey and Violentmonkey users get the update from the script attached to the latest release (`@updateURL`), so nothing reaches them before a release has passed CI and the tag checks.
