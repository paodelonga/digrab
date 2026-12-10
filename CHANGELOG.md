# Changelog

All notable changes to Digrab (named FF Grabber before 3.0.0). Versions follow the `@version` in `digrab.user.js`.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [3.1.1] - 2026-12-09

### Changed
- The button that collapses the panel is named "Collapse" ("Recolher" in Portuguese) instead of "Minimize", and its name says what the next click does ("Expand" / "Expandir" once the panel is collapsed); its symbol changes from a minus to a plus. The same word is used in the status note and the README.
- The small button on fuckingfast now has the same rounded edge and shadow as the collapsed panel bar (it was a capsule), and appears with the same entrance motion.

### Fixed
- In Firefox with Tampermonkey, one click on the button that collapses the panel did not collapse it (only a double click on the title did). The title bar can no longer undo a click on that button.

## [3.1.0] - 2026-12-08

### Changed
- New Digrab icon in the userscript manager, with a 64 px version for the places that show it larger.
- The panel title bar and the small button on fuckingfast show the Digrab symbol.
- Links in the panel use the brand's light blue.
- The Stop button is now **Pause** ("Pausar"), since Resume continues from where it was; the interrupted parts and the note read "Paused". The rate-limit countdown on each part now reads "Waiting", so it is not mistaken for a pause you asked for.
- Dragging over the part list now flips every row it covers: ticked rows get unticked and unticked rows get ticked. Coming back before releasing the button restores the rows you leave. Before, the first row decided between ticking and unticking, and undoing took another click.

### Fixed
- A drag now scrolls the part list when it reaches the top or bottom edge, so one drag can go through a long list.
- A fast drag no longer skips rows.

## [3.0.0] - 2026-12-06

### Added
- A clear message when a link carries a list in which nothing is a fuckingfast part page, and when a list is cut at 500 parts.

### Changed
- **The project is now Digrab.** The script is `digrab.user.js`, the repository is `paodelonga/digrab`, and every name inside changed with it: the address keys (`#digrab=` for a list, `#digrab-demo` for the demo), the storage of Recent, the messages between tabs and the panel. Nothing carries over from FF Grabber: install Digrab, then remove FF Grabber from your userscript manager (both would run on the same pages), and Recent starts empty.
- Install and updates now come from the script attached to the latest release instead of the `main` branch, so a change reaches you only once it is released. FF Grabber installs do not update to Digrab by themselves: install it again from the link in the README.
- Part frames show the top of the part page scaled down like a thumbnail, instead of a cut-off slice with scrollbars, and they wrap instead of scrolling sideways. A part that needs you is shown at real size across the whole row, with the Turnstile widget scrolled to the middle (demo included).
- The rate-limit pause follows the server's `Retry-After` when it sends one (up to 15 minutes). A part counts as failed after being limited 8 times, as documented (it was 9).
- The automatic retry at the end skips removed files.
- Links from FitGirl pages, pasted text and the address all go through the same check: `http` and `www` links become `https://fuckingfast.co`, and only part pages are kept.

### Fixed
- The bottom buttons no longer leave one button alone on a second line. They sit in two fixed rows: the parts-at-a-time selector (always there) with Start, Stop, Resume and Retry beside it, then Copy and **Save as .txt**. The save button has a full name again ("Save as .txt" / "Salvar como .txt"), matching the message that points to it.
- Resume during a rate-limit pause no longer cuts the pause short (it sent requests right away, which makes another limit more likely).
- A part waiting for a captcha or a Cloudflare check now gets up to 5 minutes instead of timing out at 60 s while you solve it, a second check on the same part is flagged too, and a minimized panel opens by itself when a part needs you.
- A request that ended without an answer (a network timeout) stopped the part from clicking again until it timed out.
- Several unexpected pages in a row now stop the run with a message (the site may have changed) instead of failing every part.
- After Stop, the button reads "Resume", as the message says, and is disabled while parts are being cancelled.
- An error page no longer renames a part whose link has no file name.
- File names with `(`, `)`, `[`, `]` or `'` are no longer cut short, and saved file names keep accented and non-Latin letters.
- A minimized bar with a long game title no longer stretches across the page; a single click opens it, as the README said.
- Status messages that ask for something (a failure, a captcha) wrap instead of being cut off; Recent shows the game name again on every row.
- "1 part" instead of "1 parts" in several messages; clearer texts when a part page went to another site or looked unexpected, and when copying fails. The Portuguese interface says "Iniciar" for Start everywhere.
- Game pages without FuckingFast links no longer show an empty bar for 20 seconds.
- A double click on "Get direct links" opens one tab, not two. The *Open it here* link (when the browser blocks the new tab) keeps the link back to the FitGirl tab, so Recent works there too.
- Copy buttons go back to their label (and the current count) after "Copied".
- Dark scrollbars on the dark panel, focus rings no longer cut off in the lists, a placeholder with enough contrast in Chromium, and the progress bar is announced as one.

### Security
- A crafted file name in a link can no longer add lines to the saved `.txt`, and failed-part comments no longer contain links, so download managers cannot pick anything up from them.
- A list passed in the address (`#digrab=`) only accepts fuckingfast part pages, up to 500 of them. It starts by itself only when the FitGirl tab that opened it confirms it sent that list; otherwise the panel shows the list and waits for **Start**.
- Recent entries are checked when read, not only when saved.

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

### Added
- Tests fail if any panel shows "null", "undefined", "NaN" or "[object"; `npm run screens` captures every panel state for a visual check.

### Changed
- The console install link in the README points to the script attached to the latest release.

### Fixed
- Recent on FitGirl pages showed a stray "null" and the title "Recent" twice.
- While paused by the rate limit, each part now shows "Paused: 12s" instead of a cut-off sentence.
- The bottom buttons fit on one line while running (the save button reads ".txt").

## [2.3.0] - 2026-12-04

### Added
- Recent also appears on the FitGirl page or paste that started the run: the fuckingfast tab sends the result back when it finishes, and the page shows "Links ready" with a copy button.
- CI on every push and pull request: header and translation checks, lint, and browser tests in Chromium and Firefox against local copies of the sites.
- Releases are published by GitHub Actions when a version tag is pushed.

### Changed
- Portuguese texts reviewed ("Obter links diretos", "Obtendo o link" and others).

### Fixed
- Rate limit (HTTP 429): the run no longer fails every remaining part with "Download button not found". It pauses (15 s, doubling while it continues), halves the parts at a time and carries on; a part only fails after being limited 8 times.
- Clicking, dragging and Shift+click now work on the whole row, not only on the checkbox.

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

[Unreleased]: https://github.com/paodelonga/digrab/compare/v3.1.1...HEAD
[3.1.1]: https://github.com/paodelonga/digrab/compare/v3.1.0...v3.1.1
[3.1.0]: https://github.com/paodelonga/digrab/compare/v3.0.0...v3.1.0
[3.0.0]: https://github.com/paodelonga/digrab/compare/v2.4.0...v3.0.0
[2.4.0]: https://github.com/paodelonga/digrab/compare/v2.3.1...v2.4.0
[2.3.1]: https://github.com/paodelonga/digrab/compare/v2.3.0...v2.3.1
[2.3.0]: https://github.com/paodelonga/digrab/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/paodelonga/digrab/compare/v2.1.1...v2.2.0
[2.1.1]: https://github.com/paodelonga/digrab/compare/v2.1.0...v2.1.1
[2.1.0]: https://github.com/paodelonga/digrab/releases/tag/v2.1.0
