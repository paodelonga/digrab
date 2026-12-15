# User guide

Digrab gets the direct download links (`dl.fuckingfast.co/dl/...`) for every part listed on a FitGirl game page or paste. You end up with a plain list for your download manager instead of 70 tabs and 140 clicks.

Português: [guia do usuário](user-guide.pt-BR.md). Options and limits: [configuration.md](configuration.md).

## Install

### Userscript

1. Install a userscript manager: [Tampermonkey](https://www.tampermonkey.net/) (Chrome, Edge, Brave, Opera, Firefox) or [Violentmonkey](https://violentmonkey.github.io/) (Chrome, Edge, Firefox).
2. Install Digrab from one of two places:
   - the [GitHub release](https://github.com/paodelonga/digrab/releases/latest/download/digrab.user.js): the manager shows an install page, click *Install*;
   - the [Greasy Fork page](https://greasyfork.org/en/scripts/610198-digrab): click *Install this script*.

On Chrome and other Chromium browsers, the manager runs scripts only with **Allow User Scripts** turned on. Right-click the extension icon, choose *Manage extension* and turn it on. On older Chrome versions, turn on *Developer mode* in `chrome://extensions` instead.

Updates come from the place you installed from: the GitHub release, or Greasy Fork, which follows every release.

### Console, with no extension

1. Download [digrab.user.js](https://github.com/paodelonga/digrab/releases/latest/download/digrab.user.js) from the latest release, open it in a text editor, select everything and copy.
2. On the FitGirl game page or its paste, press <kbd>F12</kbd>, open the **Console** tab, paste and press <kbd>Enter</kbd>.

The first time, Chrome and Firefox ask you to type `allow pasting` before they accept pasted code. Only paste the file from the release.

## A first run

1. Open a game page on FitGirl's site. With the userscript, the panel starts there as a small bar at the top right with the number of FuckingFast parts. Click it to open. On the paste (`paste.fitgirl-repacks.site/?...#...`) the panel opens in full.
2. The panel lists the parts. Untick the ones you do not want:
   - click a row to tick or untick it;
   - drag over several rows to flip them all (the list scrolls at its edges);
   - <kbd>Shift</kbd>+click ticks a range;
   - the filter box helps with long lists.
3. Click **Get direct links**. A fuckingfast tab opens.
   - Userscript: it starts on its own, and the FitGirl tab confirms the list it sent. If the browser blocked the new tab, use the *Open it here* link: that tab starts the same way. A `#digrab=` link that did not come from your FitGirl tab shows the list and waits for **Start**.
   - Console: the script is already in your clipboard. In the new tab press <kbd>F12</kbd>, open Console, press <kbd>Ctrl</kbd>+<kbd>V</kbd> and <kbd>Enter</kbd>.
4. Wait. Each part shows its status, and the panel shows progress and the time left.
5. When it finishes, the links are in your clipboard. **Save as .txt** writes them to a file.

## What you get

One link per line, in the same order as the paste. Failed parts go at the end as comments with the file name and the reason, and no link, so download managers skip them.

```text
https://dl.fuckingfast.co/dl/k3Jq8vXa...
https://dl.fuckingfast.co/dl/Pz0r4LmT...

# FAILED: Game_--_fitgirl-repacks.site_--_.part17.rar: Timed out
```

The links work in any download manager, or with `aria2c -i <Game>_links.txt`.

## The panel

| Button | What it does |
| --- | --- |
| Parts at a time | 1, 2, 3, 4, 6 or 8 parts resolved in parallel. The default is 2. A higher value finishes sooner but may bring rate limits or more captchas. |
| Start / Pause / Resume | Starts the queue, pauses it, and continues with the parts still missing. Parts cut off by the pause start over. |
| Retry failed | Runs only the parts that failed. Failed parts also get one automatic retry at the end, except removed files. |
| Copy N links | Copies only the links that worked. |
| Save as .txt | Saves the links. |

Click a finished part, or press <kbd>Enter</kbd> on it, to copy its link. Double-click the panel title, or use the *Collapse* button, to collapse the panel. On the part list, **All** and **None** tick or untick what the filter shows, and **Copy part list** copies the part page links (not the direct ones). A list is capped at 500 parts.

## When a frame turns purple

Each part loads in a small frame inside the panel, shown scaled down. If Cloudflare shows a check, or a part takes more than 15 seconds, its frame turns purple and is shown at full size across the panel. A collapsed panel opens by itself. Click the captcha and the script carries on. The part waits up to 5 minutes for you.

## Recent

Your last 15 runs are kept under **Recent**, to copy the links or save the `.txt` again later. It shows up in the fuckingfast panel you open without a list (the *Digrab* button) and, for runs you started from a FitGirl page, at the bottom of that page's panel too. They stay in your browser only. Old links can expire. If one stops working, run that game again.

## The demo

Open any fuckingfast.co page (or the FitGirl site) with `#digrab-demo` at the end of the address, for example `https://fuckingfast.co/#digrab-demo`, and reload if the page was already open. Digrab plays a full simulated run with the real panel: sample links, a captcha moment and a rate-limit wait. Nothing is downloaded and no part page is opened. On fuckingfast.co the captcha moment shows Cloudflare's Turnstile widget with Cloudflare's test key, which carries a "testing only" mark.

## Pasting a list by hand

On any fuckingfast.co page, open the panel (the *Digrab* button in the corner, or the console) and paste a list of links.

## Troubleshooting

**The panel does not show up on the paste.** Wait for the paste to decrypt. With the userscript, check that it is enabled and, on Chromium, that *Allow User Scripts* is on.

**Every part times out.** Open one part page by hand and see whether Cloudflare shows a challenge. Pass it, then click *Retry failed*.

**HTTP 429.** FuckingFast limits how many requests you can make in a row, often after about 100 parts. The panel says so, every part waits (15 s, doubling while it keeps happening, or as long as the server asks for, up to 15 minutes), the number of parts at a time is halved, and the run continues on its own. Pressing Pause and Resume does not shorten the wait. A part fails because of it only after being limited 8 times. The default of 2 at a time avoids most of it.

**The run stopped: "several parts in a row showed an unexpected page".** Three parts in a row loaded a page without the DOWNLOAD button, so Digrab stopped instead of failing the whole list. Open one of those parts in the browser. If the site is down or changed, wait or check the project's issues. If it looks normal, click *Resume*.

**A part says "File removed".** The file is gone from fuckingfast. It is not retried automatically. Check the game page for a newer upload.

**The page freezes with DevTools open.** fuckingfast has an anti-debugger script. Close DevTools after pasting the script.

**The links were not copied at the end.** Browsers only allow clipboard access while the tab has focus. Use **Copy N links**.

Anything else: [open an issue](https://github.com/paodelonga/digrab/issues/new/choose).
