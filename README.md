<p align="center">
  <img src="assets/hero.png" alt="Digrab: turn multi-part downloads into one queue" width="100%">
</p>

<p align="center">
  <a href="https://github.com/paodelonga/digrab/releases/latest/download/digrab.user.js"><img alt="Install from the GitHub release" src="https://img.shields.io/badge/install-GitHub_release-2563eb?style=for-the-badge&logo=github&logoColor=white"></a>
  <a href="https://greasyfork.org/en/scripts/610198-digrab"><img alt="Install from Greasy Fork" src="https://img.shields.io/badge/install-Greasy_Fork-2563eb?style=for-the-badge&logo=greasyfork&logoColor=white"></a>
</p>

<p align="center">
  <a href="https://github.com/paodelonga/digrab/releases"><img alt="Version" src="https://img.shields.io/github/v/release/paodelonga/digrab?style=flat-square&label=version&color=22c55e"></a>
  <a href="https://github.com/paodelonga/digrab/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/paodelonga/digrab/ci.yml?branch=main&style=flat-square&label=CI"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/paodelonga/digrab?style=flat-square&color=blue"></a>
  <br>
  <img alt="Chrome" src="https://img.shields.io/badge/Chrome-supported-4285F4?style=flat-square&logo=googlechrome&logoColor=white">
  <img alt="Firefox" src="https://img.shields.io/badge/Firefox-supported-FF7139?style=flat-square&logo=firefoxbrowser&logoColor=white">
  <img alt="Edge" src="https://img.shields.io/badge/Edge-supported-0078D7?style=flat-square&logo=microsoftedge&logoColor=white">
  <img alt="Brave" src="https://img.shields.io/badge/Brave-supported-FB542B?style=flat-square&logo=brave&logoColor=white">
  <img alt="Tampermonkey" src="https://img.shields.io/badge/Tampermonkey-ready-00485B?style=flat-square&logo=tampermonkey&logoColor=white">
  <img alt="Violentmonkey" src="https://img.shields.io/badge/Violentmonkey-ready-4b5260?style=flat-square">
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#usage">Usage</a> ·
  <a href="#what-you-get">Output</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#troubleshooting">Troubleshooting</a> ·
  <a href="README.pt-BR.md">Português</a>
</p>

---

Digrab gets the direct download links (`dl.fuckingfast.co/dl/...`) for every part listed on a FitGirl game page or paste. You end up with a plain list for your download manager instead of 70 tabs and 140 clicks.

It runs in your own browser, as a userscript or pasted into the console. No Python, Selenium or driver.

## Install

### Userscript (recommended)

1. Install a userscript manager: [Tampermonkey](https://www.tampermonkey.net/) (Chrome, Edge, Brave, Opera, Firefox) or [Violentmonkey](https://violentmonkey.github.io/) (Chrome, Edge, Firefox).
2. Open **[digrab.user.js](https://github.com/paodelonga/digrab/releases/latest/download/digrab.user.js)** from the GitHub release, or the **[Digrab page on Greasy Fork](https://greasyfork.org/en/scripts/610198-digrab)**. On Greasy Fork, click *Install this script*. The manager shows an install page. Click *Install*. You can also use the *Install* badges above.

> [!IMPORTANT]
> On Chrome and other Chromium browsers, Tampermonkey and Violentmonkey only run scripts with **Allow User Scripts** turned on. Right-click the extension icon, choose *Manage extension* and turn it on. On older Chrome versions, turn on *Developer mode* in `chrome://extensions` instead.

Updates come from wherever you installed it: the GitHub release, or Greasy Fork, which follows every release.

### Console (no extension)

1. Download [digrab.user.js](https://github.com/paodelonga/digrab/releases/latest/download/digrab.user.js) from the latest release, open it in a text editor, select everything and copy.
2. On the FitGirl game page (or its paste), press <kbd>F12</kbd>, open the **Console** tab, paste and press <kbd>Enter</kbd>.

> [!NOTE]
> The first time, Chrome and Firefox ask you to type `allow pasting` before they accept pasted code.

## Usage

1. Open the game page on FitGirl's site. With the userscript, the panel starts as a small bar at the top right with the number of FuckingFast parts; click it to open. The paste (`paste.fitgirl-repacks.site/?...#...`) works too.
2. The panel lists the parts. Untick the ones you don't want. Click a row to tick or untick it, or drag over several to flip them all; the list scrolls at its edges. <kbd>Shift</kbd>+click ticks a range, and the filter box helps with long lists.
3. Click **Get direct links**. A fuckingfast tab opens.
   - Userscript: it starts on its own (the FitGirl tab confirms the list it sent). If the browser blocked the new tab, use the *Open it here* link; that tab starts the same way. A `#digrab=` link that did not come from your FitGirl tab shows the list and waits for **Start**.
   - Console: the script is already in your clipboard. In the new tab press <kbd>F12</kbd>, Console, <kbd>Ctrl</kbd>+<kbd>V</kbd>, <kbd>Enter</kbd>.
4. Wait. Each part shows its status, and the panel shows progress and the time left.
5. When it finishes, the links are in your clipboard. **Save as .txt** writes them to a file.

Want to see it first? Open any fuckingfast.co page (or the FitGirl site) with `#digrab-demo` at the end of the address, for example `https://fuckingfast.co/#digrab-demo` (if the page was already open, reload it), and Digrab plays a full simulated run with the real panel: sample links, a captcha moment and a rate-limit wait. Nothing is downloaded and no part page is opened. On fuckingfast.co the captcha moment shows Cloudflare's real Turnstile widget with Cloudflare's official test key (it carries Cloudflare's "testing only" mark). If the widget can't load, the demo goes on without it.

You can also open any fuckingfast.co page, open the panel (the *Digrab* button in the corner, or the console) and paste a list of links by hand.

Your last 15 runs are kept under **Recent**, to copy the links or save the `.txt` again later. It shows up in the fuckingfast panel you open without a list (the *Digrab* button) and, for runs you started from a FitGirl page, at the bottom of that page's panel too (the fuckingfast tab sends the result back when it finishes). They stay in your browser only. Old links can expire; if one stops working, run that game again.

### If a frame turns purple

Each part loads in a small frame inside the panel, shown scaled down. If Cloudflare shows a check, or a part takes more than 15 seconds, its frame turns purple and is shown at full size across the panel (a collapsed panel opens by itself). Click the captcha and the script carries on; the part waits up to 5 minutes for you.

### Panel buttons

| Button | What it does |
| --- | --- |
| 1 to 8 parts at a time | Parts resolved in parallel (1, 2, 3, 4, 6 or 8). Default is 2. Higher values finish sooner but may hit rate limits or bring more captchas. |
| Start / Pause / Resume | Starts the queue, pauses it, and continues with the parts still missing. Parts cut off by the pause start over. |
| Retry failed (N) | Runs only the parts that failed. Failed parts also get one automatic retry at the end, except removed files. |
| Copy N links | Copies only the links that worked. |
| Save as .txt | Saves the links. Failed parts go at the end as `#` comments. |

Click a finished part, or press <kbd>Enter</kbd> on it, to copy its link. Double-click the panel title to collapse it. On the part list, **All** and **None** tick or untick what the filter shows, and **Copy part list** copies the part page links (not the direct ones). A list is capped at 500 parts.

## Screenshots

<table>
  <tr>
    <td align="center" width="33%"><img src="assets/paste-panel.en.png" alt="Picking parts on the paste"><br><sub>Picking parts on the paste</sub></td>
    <td align="center" width="33%"><img src="assets/panel-progress.en.png" alt="Resolving, 2 at a time"><br><sub>Resolving, 2 at a time</sub></td>
    <td align="center" width="33%"><img src="assets/panel-finished.en.png" alt="Done, ready to copy"><br><sub>Done, ready to copy</sub></td>
  </tr>
</table>

## What you get

One link per line, in the same order as the paste. Failed parts, if any, go at the end as comments with the file name and the reason, and no link in them, so download managers skip them.

```text
https://dl.fuckingfast.co/dl/k3Jq8vXa...
https://dl.fuckingfast.co/dl/Pz0r4LmT...
https://dl.fuckingfast.co/dl/Wc7nE2yB...
...

# FAILED: Game_--_fitgirl-repacks.site_--_.part17.rar: Timed out
```

<sub>Tokens shortened here. The real ones are long, and they work in any download manager or with `aria2c -i <Game>_links.txt`.</sub>

## How it works

The part page on fuckingfast has a DOWNLOAD button that sends `POST /f/<id>/go` through htmx, with a Cloudflare Turnstile token. The server answers with an `HX-Redirect` header that points to the file.

Digrab opens each part page in an iframe on the same fuckingfast tab. The page runs its own flow in your browser, Turnstile included. The script clicks DOWNLOAD, reads the link from `HX-Redirect` and cancels the redirect, so no download starts. The site opens an ad on the first click, so the script clicks twice and blocks the ad popup.

```mermaid
sequenceDiagram
    participant P as FitGirl game page or paste
    participant G as Digrab
    participant F as fuckingfast part (iframe)
    participant S as fuckingfast server
    P->>G: FuckingFast part list
    G->>F: open part page
    F->>S: POST /f/{id}/go + Turnstile token
    S-->>F: HX-Redirect: dl.fuckingfast.co/dl/...
    G-->>F: read header, cancel redirect
    G->>G: collect link, next part
```

The paste is read from the page after PrivateBin decrypts it. Nothing is sent anywhere else.

## Compatibility

| | Userscript | Console |
| --- | --- | --- |
| Chrome, Edge, Brave, Opera | Tampermonkey, Violentmonkey | yes |
| Firefox | Tampermonkey, Violentmonkey | yes |
| Greasemonkey 4 | not tested | yes |

The interface follows the browser language: Portuguese for `pt-*`, English for everything else.

## Troubleshooting

<details>
<summary><b>The panel doesn't show up on the paste</b></summary>

Wait for the paste to decrypt. With the userscript, check that it is enabled and, on Chromium, that *Allow User Scripts* is on.
</details>

<details>
<summary><b>Every part times out</b></summary>

Open one part page by hand and see whether Cloudflare shows a challenge. Pass it, then click *Retry failed*.
</details>

<details>
<summary><b>HTTP 429</b></summary>

FuckingFast limits how many requests you can make in a row (often after about 100 parts). When that happens the panel says so, every part waits (15 s, doubling while it keeps happening, or as long as the server asks for, up to 15 minutes), the number of parts at a time is halved, and the run continues on its own. Pressing Pause and Resume does not shorten the wait. Nothing is marked as failed because of it unless a part is limited 8 times. The default of 2 at a time avoids most of it.
</details>

<details>
<summary><b>The run stopped: "several parts in a row showed an unexpected page"</b></summary>

Three parts in a row loaded a page without the DOWNLOAD button, so Digrab stopped instead of failing the whole list. Open one of those parts in the browser: if the site is down or changed, wait or check the project's issues; if it looks normal, click *Resume*.
</details>

<details>
<summary><b>A part says "File removed"</b></summary>

The file is gone from fuckingfast. It is not retried automatically; check the game page for a newer upload.
</details>

<details>
<summary><b>The page freezes with DevTools open</b></summary>

fuckingfast has an anti-debugger script. Close DevTools after pasting the script.
</details>

<details>
<summary><b>The links weren't copied at the end</b></summary>

Browsers only allow clipboard access while the tab has focus. Use **Copy N links**.
</details>

## Contributing

Guides and how the script works: [docs/](docs/README.md). Checks, tests and the code style are in [CONTRIBUTING.md](CONTRIBUTING.md), and everyone follows the [Code of Conduct](CODE_OF_CONDUCT.md). Need help? See [SUPPORT.md](SUPPORT.md). Changes per version: [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE). Not affiliated with FitGirl Repacks or fuckingfast.co.
