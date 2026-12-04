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

That runs three things, the same ones CI runs on every push and pull request:

- `npm run check`: userscript header (required keys, `@version`, `@match`, install URLs) and the translations (every key in English and Portuguese, with the same parameters).
- `npm run lint`: ESLint.
- `npm test`: Playwright in Chromium and Firefox. The FitGirl paste, a game page and fuckingfast part pages are served from local fixtures (`tests/fixtures.mjs`), so the tests never reach the real sites or Cloudflare. The part pages copy the real flow: the first click opens an ad, the second answers with `HX-Redirect`.

Every test also fails if a panel shows `null`, `undefined`, `NaN` or `[object`. Before a release, look at the panels too: `npm run screens -- screens pt-BR` (or `en-US`) saves a screenshot of each state (part list, Recent, rate-limit pause, finished) into `screens/`, and `npm run demo-video` records the demo mode (`#ffgrab-demo`) to check motion: transitions should be smooth, with no jumps in the panel height.

Interface text lives in `STRINGS` in the script. Add every new string to both `en` and `pt`.

## Releasing

1. Write what changed under `## [Unreleased]` in `CHANGELOG.md`.
2. `npm run bump -- X.Y.Z` sets the version in the script header, `package.json` and the changelog.
3. `npm run verify`
4. Commit and tag, signed, then push:

   ```bash
   git commit -am "vX.Y.Z"
   git tag -s vX.Y.Z -m "vX.Y.Z"
   git push origin main vX.Y.Z
   ```

The Release workflow runs the checks again, makes sure the tag matches `@version` and sits on `main`, and publishes the GitHub release with the changelog section as notes and `ff-grabber.user.js` attached. Tampermonkey and Violentmonkey users get the update from the raw URL on `main`.
