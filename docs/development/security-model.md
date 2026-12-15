# Security model

To report a problem, follow [SECURITY.md](../../SECURITY.md). Below: what the script can reach and what it checks.

## What runs where

- The script runs in the browser, on `fitgirl-repacks.site`, `paste.fitgirl-repacks.site` and `fuckingfast.co`, and nowhere else (`@match`).
- It has no server and makes no request of its own to any other site. The only requests are the part pages that the user's browser loads in the panel's frames, and the Turnstile script in the demo.
- It runs with `@grant none`: no `GM_*` functions, no cross-origin requests, no storage of the userscript manager. It shares the JavaScript context of the page it runs on, so it keeps no secret. The only data it stores is Recent: links and file names, in `localStorage`, in that browser.

## What the script does not trust

| Input | Check |
| --- | --- |
| The part list in the address (`#digrab=`) | Only fuckingfast part pages are kept, at most 500, whoever made the link. The list is removed from the address so a reload does not start over. |
| The hand-off between tabs | `postMessage` only between the FitGirl origins and fuckingfast.co. The fuckingfast tab asks (`digrab:hello` with a nonce) and the FitGirl tab confirms (`digrab:go` with the same nonce). A list that did not come from the FitGirl tab waits for the user to press Start. |
| Links read from a part page | `take()` accepts only an `https` link on a `fuckingfast.co` host that starts with `dl.` or whose path starts with `/dl/`. |
| Recent entries read from storage | Each entry is cleaned and validated (`cleanEntry`): the shape, the links and the lengths. |
| File names | Length-limited, and the saved `.txt` cannot be given extra lines by a crafted name (a test covers it). |
| The test hook | Known keys only, numbers inside a range. A page script cannot use it to cause a click storm. |

## Console mode

Pasting the script in the console copies code that runs with the full power of the page. Only paste the file from the [latest release](https://github.com/paodelonga/digrab/releases/latest), and never code that someone else asks you to paste. Browsers ask for `allow pasting` the first time for this reason.

## Supply chain

- The script has no runtime dependencies, and nothing is fetched at run time.
- Installs and updates come from the release asset (`@updateURL`) or from Greasy Fork, which follows the release. A change reaches users only after a release has passed CI and the tag checks.
- Releases are immutable, `main` accepts only signed commits that passed CI, and version tags cannot be moved. See [repository-rules.md](repository-rules.md).
- Dependabot updates the GitHub Actions and the npm dev tools monthly.

## What a report should cover

Anything that lets a web page or a crafted link make the script open other sites, run code, change the links it hands out, or write lines into the saved `.txt`.
