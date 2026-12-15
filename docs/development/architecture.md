# Architecture

Digrab is one file, `digrab.user.js`, of about 3,600 lines. It has no runtime dependencies and no build step. The same file runs as a userscript and pasted into a browser console.

## Sections of the file

| Section | What it holds |
| --- | --- |
| header | The userscript metadata block: name, `@version`, `@match`, install and update URLs, `@icon`, `@icon64`, `@grant none`. |
| types | `@typedef`s for the core data: a part, a Recent entry, the run state, a message between tabs. |
| config | `CFG`, the pacing and limits that tests can shorten, with `RANGE` and the test hook. |
| named values | `TIMING`, `LIMITS`, `HTTP_STATUS`, `RUN_PHASE`, `PART_STATUS` and the other frozen groups. |
| i18n | `STRINGS.en` and `STRINGS.pt`, and `TEXT`. See [i18n.md](i18n.md). |
| UI | The panel: tokens and CSS, the shadow root, buttons, the part list. See [design-system.md](design-system.md). |
| list mode | The FitGirl panel: reading the part links, the list, and the hand-off to the fuckingfast tab. |
| Recent | Saving and reading the last runs, and the messages between tabs. |
| one part | `PartAttempt`: resolving one part. See [resolving-a-part.md](resolving-a-part.md). |
| demo | The simulated run behind `#digrab-demo`. |
| run | The queue, the rate-limit pause and the run phases. See [states.md](states.md). |
| boot | `boot()` picks what to start from the site and the address. |

## Two tabs, three sites

The script is installed for three sites and runs on each. What it does depends on where it is:

| Where | Mode | What the panel does |
| --- | --- | --- |
| `fitgirl-repacks.site` game page | list mode | Reads the part links of the post. Starts collapsed with a userscript manager. |
| `paste.fitgirl-repacks.site` | list mode | Reads the links after PrivateBin decrypts the paste. |
| `fuckingfast.co` with `#digrab=…` | run mode | Resolves the list. |
| `fuckingfast.co` with no list | input mode | A small button opens the panel, to paste a list or open Recent. |
| any supported page with `#digrab-demo` | demo | A simulated run with sample links. |

Starting a run is a hand-off between two tabs. **Get direct links** opens `https://fuckingfast.co/<id>#digrab=<list>` in a new tab. That tab resolves the parts and, at the end, sends the result back to the FitGirl tab.

```mermaid
sequenceDiagram
  participant F as FitGirl tab (list mode)
  participant U as fuckingfast tab (run mode)
  F->>U: open fuckingfast.co/<id>#digrab={links, nonce}
  U->>F: digrab:hello {nonce}
  F->>U: digrab:go {nonce}
  Note over U: resolves the parts
  U->>F: digrab:run {entry}
  Note over F: shows the result in Recent
```

The messages go through `postMessage` and only between the FitGirl origins and fuckingfast.co. The nonce ties the confirmation to the list that was sent. See [security-model.md](security-model.md).

## State

- The run is one object with a `phase`, and each part has a `status`. See [states.md](states.md).
- Recent is kept in `localStorage` under `digrab:history`, up to 15 runs. `localStorage` is per origin, which is why the fuckingfast tab sends its result back to the FitGirl tab: each origin keeps its own copy.

## Why one file

An install is one URL and one file, nothing is fetched at run time, and every change reaches users only through a release that passed CI. The size has a cost: new hosts and settings will not fit well in it. A split into modules with a build step has to keep the released file readable and unminified.

## Constraints that explain odd-looking code

- The paste page has a strict content security policy, so styles are constructed, not inline.
- The part page is loaded in a frame of the same origin so that the page's own htmx and Turnstile run.
- The Turnstile widget stays inside its own iframe. The demo uses Cloudflare's published test key, and the widget shows Cloudflare's "testing only" mark.
- `rel="opener"` on the "Open it here" link keeps the hand-off working when the browser blocks the new tab.

Before changing code that looks odd, find out why it is there: `git log`, the changelog and the tests.
