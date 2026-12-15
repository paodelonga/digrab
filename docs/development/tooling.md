# Tooling

The script has no runtime dependencies. Node is needed only for the checks, the tests and the release scripts. CI runs Node 24.

## npm scripts

| Script | What it does |
| --- | --- |
| `npm run check` | `node --check` on the script, then `scripts/check.mjs`. |
| `npm run lint` | ESLint (`eslint.config.js`). |
| `npm run typecheck` | `tsc -p tsconfig.json`: strict checks of the JSDoc types over `digrab.user.js` and `digrab-globals.d.ts`. No build step. |
| `npm run test:unit` | `node --test "scripts/*.test.mjs"`. |
| `npm test` | Playwright, in Chromium and Firefox. |
| `npm run verify` | All of the above, in that order. |
| `npm run bump -- X.Y.Z` | Starts a release: sets the version and turns `## [Unreleased]` into the new version. |
| `npm run screens` | Screenshots of the panel states. See [testing.md](testing.md). |
| `npm run demo-video` | Records the demo mode. |

## `scripts/check.mjs`

Static checks that the type checker and the linter cannot make:

- The userscript header: required keys, `@version` equal in the script, `package.json` and `package-lock.json`, `@match` and `@include`, the install URLs.
- `@icon` is the Digrab symbol as a base64 SVG, `@icon64` a 64 × 64 base64 PNG, and the shape the panel draws matches `@icon`.
- The translations: `STRINGS` is evaluated, every key exists in English and Portuguese with the same parameters, and every `TEXT.key` the code uses exists.
- The design system: colors live only in the token block at the top of the panel's CSS, and a raw color anywhere else fails the check.
- That the script has no `debugger`, `console.log` or second `replaceChildren`.
- That no file uses the project's old name (the changelog and `tests/legacy-names.mjs` are excepted).
- With `--tag vX.Y.Z` (the Release workflow): the tag equals `@version` and `package.json`.

## Other scripts

- `scripts/changelog.mjs X.Y.Z` prints the changelog section of a version. The Release workflow uses it for the release notes.
- `scripts/ci-changes.mjs` decides the CI mode. See [ci.md](ci.md).
- `scripts/bump.mjs` refuses an empty "Unreleased", a version that is not newer, or one already in the changelog, and changes nothing when it refuses.

## Lint and types

ESLint enforces the [code style](../../CONTRIBUTING.md#code-style) with `eslint-plugin-jsdoc` (every function has a typed JSDoc), `eslint-plugin-unicorn` and `@stylistic/eslint-plugin`. Lint runs with zero warnings. TypeScript only checks: the script is the file that ships, and nothing is compiled.
