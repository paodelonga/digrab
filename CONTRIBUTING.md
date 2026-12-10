# Contributing

The script is a single file, `digrab.user.js`, with no runtime dependencies. Node is only needed for the checks and tests.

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

- `npm run check`: userscript header (required keys, `@version` equal in the script, `package.json` and `package-lock.json`, `@match` and `@include`, install URLs, `@icon` and `@icon64`, and that the shape of the symbol the panel draws matches `@icon`) and the translations (`STRINGS` is evaluated: every key in English and Portuguese, with the same parameters, and every `TEXT.key` the code uses exists), and that no file uses the project's old name (the changelog and `tests/legacy-names.mjs` excepted).
- `npm run lint`: ESLint, with the code style below (names, constants, function size, JSDoc).
- `npm run typecheck`: TypeScript checks the script's JSDoc types without building anything (`tsconfig.json`, strict).
- `npm test`: Playwright in Chromium and Firefox. The FitGirl paste, a game page and fuckingfast part pages are served from local fixtures (`tests/fixtures.mjs`), so the tests never reach the real sites or Cloudflare. The part pages copy the real flow: the first click opens an ad, the second answers with `HX-Redirect`.

Every test also fails if any panel, in any tab, shows `null`, `undefined`, `NaN` or `[object`, hidden parts, tooltips, accessible names and the tab title included. In CI a test that only passes on its retry fails the build.

Before a release, look at the panels too: `npm run screens -- screens pt-BR firefox` (locale `pt-BR` or `en-US`, engine `chromium` or `firefox`) saves a screenshot of each of its 14 states into `screens/`: the collapsed bar with a long title, the game page, the paste with Recent, a list waiting for Start, running, paused and finished with a failure (the widest footer), the rate-limit pause, finished, a Cloudflare check, the demo captcha, the input view with Recent, a 360 px window, and the floating button on a plain fuckingfast page (it must have the collapsed bar's edge and shadow). Check both languages in both engines. `npm run demo-video` records the demo mode (`#digrab-demo`) to check motion: transitions should be smooth, with no jumps in the panel height.

A test for a fix should fail without the fix. `DIGRAB_SCRIPT` runs the tests against another copy of the script, for example a release (needs `gh` signed in):

```bash
gh release download vX.Y.Z --pattern '*.user.js' --output /tmp/old.user.js --clobber
DIGRAB_SCRIPT=/tmp/old.user.js npx playwright test tests/review.spec.mjs --project=chromium --retries=0
```

Releases before 3.0.0 use the project's old element, storage and message names, so against them only the tests that do not depend on those names are a meaningful control. For a change after the rename, compare with a 3.x release.

CI (`.github/workflows/ci.yml`) is one job, *Checks and tests*, that only runs what a commit needs (`scripts/ci-changes.mjs` decides):

- **docs**: every changed file is Markdown, `docs/`, `assets/`, `LICENSE` or an issue/PR template, so the checks, lint and unit tests run and the browser tests don't. Any other file, or one nobody listed, runs everything.
- **full**: the checks, then the browser tests in Chromium and Firefox. Tags (releases), the weekly Monday run, manual runs and anything the script can't tell run full.
- **verified**: a push to `main` of a commit that already passed *Checks and tests* (the merge commit CI checked on the pull request) runs nothing again.

The cheap checks run first, so a lint error stops the job before the browsers are installed. A new push to a pull request cancels the run it replaces.

Interface text lives in `STRINGS` in the script. Add every new string to both `en` and `pt`.

## Code style

The script is being brought up to this standard. New code follows it now; existing code changes only in refactor-only changes, never in passing inside a fix or a feature.

### Names

- English, descriptive, pronounceable and easy to search for. A reader should never have to decode a name: `partCount`, not `n`; `event` or `error`, not `e`; `index`, or better a `for…of` loop, not `i`.
- No one- or two-letter names, except `id`. Abbreviate only when the short form is better known than the word (`url`, `css`, `dom`).
- Functions start with a verb (`resolvePart`, `renderFooter`). Booleans read as a yes/no question (`isRunning`, `hasList`, `canRetry`). Collections are plural (`parts`, not `partList`).
- A name says everything a function does: if it also changes something else, the name says so, or the change moves to its own function. Name what a thing is, not how it is built (`resolvedLinks`, not `okUrls`).
- One word per idea, the words of the project: a part is a `part`, a run is a `run`, a direct link is a `directLink`, Recent is `recent`.

### Constants

- Every number other than `0`, `1` and `-1` is a named constant that carries its unit: `CLICK_RETRY_INTERVAL_MS`, `MAX_PARTS_PER_LIST`, `PART_VIEW_WIDTH_PX`, `HTTP_TOO_MANY_REQUESTS`. Use `_` separators in long numbers.
- Constants are grouped by subject and frozen (`TIMING`, `LIMITS`, `LAYOUT`, `STORAGE_KEYS`, `MESSAGE_TYPES`, `SELECTORS`). Strings that are a contract (storage keys, message types, the address hash key, selectors) live only there; interface text lives only in `STRINGS`.
- A set of states is one named set of values (`PART_STATUS.NEEDS_YOU`), not loose strings, and not several booleans that have to be combined (`running && !stopping && started`): one `phase` value makes the impossible combinations impossible.

### Functions

- A function does one thing at one level of abstraction: up to about 50 lines, a cyclomatic complexity of 10, three levels of nesting and three parameters (more become one options object with named fields).
- No boolean parameter that switches what a function does; write two functions.
- No output arguments: a function does not quietly change the object it was given. Decide in a pure function that returns the new value, then apply it in a function whose name says what it changes. Functions whose stated job is to change an element (`fill(element, …)`) are fine: the name is the contract.
- Return early instead of nesting `else`. No nested ternaries. Give complex conditions a name (`const isRateLimited = …`).
- One statement per line, and braces on every block.

### Language

- `const` by default, `let` only when the variable is reassigned, never `var`; one declaration per line.
- `===` and `!==` always. Choose the default operator on purpose: `??` when only a missing value (`null`, `undefined`) falls back, `||` when an empty one (`''`, `0`) should fall back too. `?.` only where the value can really be missing.
- Named functions are function declarations; arrow functions are for callbacks.
- Catch only what you can handle. An empty `catch` needs a comment that says what can fail and why it is safe to ignore (storage, the clipboard, a frame from another origin).
- No commented-out code, `console.log` or `debugger`. Comments that describe how things used to be, or that no longer match the code, are deleted.

### Comments and types

- Names say what; comments say why (a decision, a limit of the site, the reason behind a pacing choice).
- Every function has a JSDoc block: one sentence, then `@param` and `@returns` with types. Core data (a part, a Recent entry, the run state, a message between tabs) is described once with `@typedef`.

### Tests

- A new test checks one behaviour, runs fast and on its own, and gives the same result every time.
- A test for a fix fails without the fix (see above).

### Refactoring and review

- Before changing code that looks odd, find out why it is there: `git log`, the changelog, the tests. Much of it works around a limit of the sites (a strict CSP, frames, the captcha widget).

- A refactor that is only about quality does not change behaviour: refactor-only commits, the tests green without being edited (a test that has to change means the behaviour changed: stop and ask), the screenshots identical pixel for pixel, and a deliberate mutation that the tests catch.
- Large renames are done with a tool that understands scope, not with search and replace.
- Code left unused by a change is listed and removed in its own commit after the maintainer agrees.
- A refactor should reduce what a reader has to keep in mind, not move it around. Splitting a long function into short ones that still share the same loose state only relocates the problem; replacing three booleans with one phase removes it. Count the names and values a reader needs before and after.
- Reviews look at correctness, readability, design, security and performance, and every structural problem comes with a concrete fix (extract a function, replace a chain of conditions with a lookup table, separate orchestration from the work it orders, make a data shape explicit).
- Keep each commit reviewable: the reviewer must be able to tell exactly what changed in behaviour. A mechanical rename can be large; new logic mixed with a refactor cannot. The message says what changed and why, never just "phase 2" or "move code".
- Say a check passed only after running it and reading its output.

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

The Release workflow runs the checks again, makes sure the tag matches `@version` and sits on `main`, and publishes the GitHub release with the changelog section as notes and `digrab.user.js` attached. Tampermonkey and Violentmonkey users get the update from the script attached to the latest release (`@updateURL`), so nothing reaches them before a release has passed CI and the tag checks.
