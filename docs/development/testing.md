# Testing

## Setup

```bash
npm ci
npx playwright install chromium firefox
```

## The checks

```bash
npm run verify
```

That runs what CI runs, in this order:

| Step | What it does |
| --- | --- |
| `npm run check` | Static checks of `digrab.user.js` (see [tooling.md](tooling.md)): the userscript header, `@version` equal in the script, `package.json` and `package-lock.json`, the install URLs, `@icon` and `@icon64`, the translations, and that no file uses the project's old name. |
| `npm run lint` | ESLint, with the [code style](../../CONTRIBUTING.md#code-style): names, constants, function size, JSDoc. |
| `npm run typecheck` | TypeScript checks the JSDoc types without building anything (`tsconfig.json`, strict). |
| `npm run test:unit` | Node's test runner on the scripts (`scripts/*.test.mjs`). |
| `npm test` | Playwright in Chromium and Firefox. |

## Browser tests

The FitGirl paste, a game page and the fuckingfast part pages are served from local fixtures (`tests/fixtures.mjs`) through `page.route()` in each browser context. The tests never reach the real sites or Cloudflare. The part pages copy the real flow: the first click opens an ad, the second answers with `HX-Redirect`.

Fixture parts with special behavior cover the error paths: a request that ends without an answer, a Cloudflare check that never clears, a `/go` request that answers 429 with `Retry-After` once, a check followed by a page where nothing answers, and pages without a DOWNLOAD button.

| File | Covers |
| --- | --- |
| `tests/digrab.spec.mjs` | The main flows: reading the list, picking parts, running, copying and saving. |
| `tests/review.spec.mjs` | Defects found in review: Pause and Resume, rate limits, odd pages, crafted file names. |
| `tests/drag.spec.mjs` | Dragging over the part list to tick and untick rows. |
| `tests/brand.spec.mjs` | The Digrab symbol in the panel and the floating button. |
| `tests/legacy-names.spec.mjs` | That the script ignores every name from before 3.0: storage key, address key, demo address and message type. |

The main suites (`digrab.spec.mjs`, `review.spec.mjs`, `legacy-names.spec.mjs`) also fail if any panel, in any tab, shows `null`, `undefined`, `NaN` or `[object`: hidden parts, tooltips, accessible names and the tab title included. The other two check the panel of the page they test.

### The test hook

Tests shorten the waits through `window.__digrabTestConfig`. Nothing sets it in normal use. Only known keys with numbers inside a range are taken, so not even a hostile page script can turn it into a click storm or hundreds of frames.

### Flaky tests

In CI a test that only passes on its retry fails the build (`failOnFlakyTests`). A flaky test gets fixed, not hidden. Wait for the thing the test depends on instead of for a fixed time.

## A test for a fix fails without the fix

A new test checks one behavior, runs on its own and gives the same result every time. For a fix, run it against the code without the fix first. `DIGRAB_SCRIPT` runs the tests against another copy of the script, for example a release (needs `gh` signed in):

```bash
gh release download vX.Y.Z --pattern '*.user.js' --output /tmp/old.user.js --clobber
DIGRAB_SCRIPT=/tmp/old.user.js npx playwright test tests/review.spec.mjs --project=chromium --retries=0
```

Releases before 3.0.0 use the project's old element, storage and message names, so against them only the tests that do not depend on those names are a meaningful control. For a change after the rename, compare with a 3.x release.

## Looking at the panels

Assertions do not see layout. Before a release, and after any interface change:

```bash
npm run screens -- screens pt-BR firefox
```

The locale is `pt-BR` or `en-US`, the engine `chromium` or `firefox`. It saves a screenshot of each of the 14 states into `screens/`:

- the collapsed bar with a long title;
- the game page;
- the paste with Recent;
- a list waiting for Start;
- running, paused and finished with a failure (the widest footer);
- the rate-limit pause;
- finished;
- a Cloudflare check;
- the demo captcha;
- the input view with Recent;
- a 360 px window;
- the floating button on a plain fuckingfast page (it must have the collapsed bar's edge and shadow).

Check both languages in both engines. `npm run demo-video` records the demo mode (`#digrab-demo`) to check motion: transitions should be smooth, with no jumps in the panel height.
