# Changelog

All notable changes to FF Grabber. Versions follow the `@version` in `ff-grabber.user.js`.

## [Unreleased]

## [2.4.0] - 2026-12-04

### Added
- Demo mode: add `#ffgrab-demo` to the address of a supported page to watch a full simulated run with the real panel (sample links, a captcha moment, a rate-limit pause) without opening any part page. Frames show the part page as in a real run; on fuckingfast.co the captcha moment is Cloudflare's real Turnstile widget with its official test key. Demo runs are not saved in Recent and nothing is copied.
- Motion, with one easing (`cubic-bezier(0.22, 1, 0.36, 1)`) everywhere: the panel slides in, notes fade in when they change, finished parts flash green, buttons react to hover and press, and the captcha area opens and closes smoothly instead of making the panel jump. `prefers-reduced-motion` turns all of it off.
- `npm run demo-video` records the demo mode to a video, for checking motion or making README media.

### Changed
- A part that needs a captcha grows to 300 px so the whole widget fits.
- The frames area is inert and hidden from assistive tech while closed.
- Accessibility (WCAG 2.1 AA): primary buttons and field borders now meet contrast, a visible focus ring on every control, the panel is a named region, notes are announced as status messages (countdown ticks are not), the text fields have labels, and finished parts can be copied with Enter or Space.
- During a rate-limit pause the frames area closes at once and the time left includes the pause.

## [2.3.1] - 2026-12-04

### Fixed
- Recent on FitGirl pages showed a stray "null" and the title "Recent" twice.
- While paused by the rate limit, each part now shows "Paused: 12s" instead of a cut-off sentence.
- The bottom buttons fit on one line while running (the save button reads ".txt").

### Changed
- The console install link in the README points to the script attached to the latest release.

### Added
- Tests fail if any panel shows "null", "undefined", "NaN" or "[object"; `npm run screens` captures every panel state for a visual check.

## [2.3.0] - 2026-12-04

### Added
- Recent also appears on the FitGirl page or paste that started the run: the fuckingfast tab sends the result back when it finishes, and the page shows "Links ready" with a copy button.
- CI on every push and pull request: header and translation checks, lint, and browser tests in Chromium and Firefox against local copies of the sites.
- Releases are published by GitHub Actions when a version tag is pushed.

### Fixed
- Rate limit (HTTP 429): the run no longer fails every remaining part with "Download button not found". It pauses (15 s, doubling while it continues), halves the parts at a time and carries on; a part only fails after being limited 8 times.
- Clicking, dragging and Shift+click now work on the whole row, not only on the checkbox.

### Changed
- Portuguese texts reviewed ("Obter links diretos", "Obtendo o link" and others).

## [2.2.0] - 2026-12-04

### Added
- Works on FitGirl game pages: the FuckingFast links are read straight from the page. With the userscript it starts as a small bar at the top right with the number of parts.
- Drag over the part list to tick or untick several parts at once.
- Recent: the fuckingfast panel keeps the last 15 runs, to copy the links or save the `.txt` again. Stored in the browser only.
- Up to 8 parts at a time (1, 2, 3, 4, 6 or 8). The default stays at 2.

### Fixed
- Short part names now work on games with optional files (`fg-optional-*.bin`).
- The Portuguese interface uses "partes".

## [2.1.1] - 2026-12-04

### Fixed
- The stats line showed a stray "null" when there was no time estimate.

## [2.1.0] - 2026-12-03

### Added
- First public release: userscript (Tampermonkey, Violentmonkey) and console script in one file.
- Panel on the FitGirl paste to pick parts; the fuckingfast tab starts on its own.
- Progress, retry, stop/resume, copy and save as `.txt`.
- Interface in English and Portuguese.

[Unreleased]: https://github.com/paodelonga/ff-grabber/compare/v2.4.0...HEAD
[2.4.0]: https://github.com/paodelonga/ff-grabber/compare/v2.3.1...v2.4.0
[2.3.1]: https://github.com/paodelonga/ff-grabber/compare/v2.3.0...v2.3.1
[2.3.0]: https://github.com/paodelonga/ff-grabber/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/paodelonga/ff-grabber/compare/v2.1.1...v2.2.0
[2.1.1]: https://github.com/paodelonga/ff-grabber/compare/v2.1.0...v2.1.1
[2.1.0]: https://github.com/paodelonga/ff-grabber/releases/tag/v2.1.0
