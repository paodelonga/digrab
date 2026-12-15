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

That runs what CI runs: the static checks of the script, lint, types, the unit tests of the scripts and the browser tests in Chromium and Firefox. The browser tests use local fixtures, so they never reach the real sites. [Testing](docs/development/testing.md) explains the fixtures, the controls (a test for a fix must fail without the fix) and how to look at the panels with `npm run screens`. [Tooling](docs/development/tooling.md) lists every script. [CI](docs/development/ci.md) explains the three modes: a change that only touches documentation, images or templates skips the browser tests.

Interface text lives in `STRINGS` in the script. Add every new string to both `en` and `pt` ([details](docs/development/i18n.md)).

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
- A test for a fix fails without the fix ([how](docs/development/testing.md#a-test-for-a-fix-fails-without-the-fix)).

### Refactoring and review

- Before changing code that looks odd, find out why it is there: `git log`, the changelog, the tests. Much of it works around a limit of the sites (a strict CSP, frames, the captcha widget).

- A refactor that is only about quality does not change behaviour: refactor-only commits, the tests green without being edited (a test that has to change means the behaviour changed: stop and ask), the screenshots identical pixel for pixel, and a deliberate mutation that the tests catch.
- Large renames are done with a tool that understands scope, not with search and replace.
- Code left unused by a change is listed and removed in its own commit after the maintainer agrees.
- A refactor should reduce what a reader has to keep in mind, not move it around. Splitting a long function into short ones that still share the same loose state only relocates the problem; replacing three booleans with one phase removes it. Count the names and values a reader needs before and after.
- Reviews look at correctness, readability, design, security and performance, and every structural problem comes with a concrete fix (extract a function, replace a chain of conditions with a lookup table, separate orchestration from the work it orders, make a data shape explicit).
- Keep each commit reviewable: the reviewer must be able to tell exactly what changed in behaviour. A mechanical rename can be large; new logic mixed with a refactor cannot. The message says what changed and why, never just "phase 2" or "move code".
- Say a check passed only after running it and reading its output.

## Pull requests

Changes go through a branch and a pull request. Commits follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) and are signed. The pull request template lists what a reviewer expects. The rules on `main` and the merge method are in [Repository rules](docs/development/repository-rules.md). The rest of the documentation, including how the script works, is in [docs/](docs/README.md).

## Releasing

Merging with a signed merge commit, cutting a release and checking Greasy Fork afterwards are described in [Releasing](docs/development/releasing.md).

Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md). Security problems go through [private reporting](SECURITY.md). Questions: [SUPPORT.md](SUPPORT.md).
