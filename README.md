# FF Grabber

[Português](README.pt-BR.md)

Gets the direct download links (`dl.fuckingfast.co/dl/...`) for every part listed in a FitGirl paste, so you can drop them into a download manager instead of opening 70 tabs by hand.

It runs in your own browser, either as a userscript or pasted into the console. There is nothing to install besides a userscript manager, and no Python, Selenium or driver.

## Install

### Userscript (recommended)

1. Install a userscript manager:
   - [Tampermonkey](https://www.tampermonkey.net/) (Chrome, Edge, Brave, Opera, Firefox)
   - [Violentmonkey](https://violentmonkey.github.io/) (Chrome, Firefox)
2. Open this link: **[ff-grabber.user.js](https://raw.githubusercontent.com/paodelonga/ff-grabber/main/ff-grabber.user.js)**. The manager shows an install page. Click *Install*.

On Chrome and other Chromium browsers, Tampermonkey needs the **Allow User Scripts** switch on (right-click the Tampermonkey icon, *Manage extension*, then turn on *Allow User Scripts*; on older Chrome versions, turn on *Developer mode* in `chrome://extensions`). If scripts don't run at all, this is usually the reason.

The script updates itself through the same link.

### Console (no extension)

1. Open [ff-grabber.user.js](ff-grabber.user.js), select everything and copy.
2. On the FitGirl paste page, press `F12`, go to the **Console** tab, paste and press `Enter`.
   The first time, Chrome and Firefox ask you to type `allow pasting` before they let you paste.

## Usage

1. Open the FitGirl paste with the links (`paste.fitgirl-repacks.site/?...#...`).
2. A panel lists the parts. Untick the ones you don't want. The filter box and Shift+click help with long lists.
3. Click **Get direct links**. A fuckingfast tab opens.
   - Userscript: it starts on its own.
   - Console: the script is already in your clipboard. In the new tab press `F12`, Console, `Ctrl+V`, `Enter`.
4. Wait. Each part shows its status, and the panel shows the progress and an estimate of the time left.
5. When it finishes, the links are copied to the clipboard. **Save .txt** saves them to a file.

You can also open any fuckingfast.co page, open the panel (the *FF Grabber* button in the corner, or the console) and paste a list of links by hand.

### If a frame turns purple

Each part is loaded in a small frame inside the panel. If a part takes more than 15 seconds, its frame turns purple and gets bigger. That usually means Cloudflare wants a click on the captcha. Click it and the script carries on.

### Panel buttons

| Button | What it does |
| --- | --- |
| Stop / Resume | Stops the queue. Resume continues with the parts that are still missing. |
| Retry failed | Runs only the parts that failed. |
| 1 to 4 at a time | How many parts are resolved in parallel. 2 is the default. Going higher may hit rate limits. |
| Copy links | Copies only the links that worked. |
| Save .txt | Saves the links. Failed parts go at the end as `#` comments, which aria2 and JDownloader ignore. |

Clicking a finished part copies its link.

## How it works

The fuckingfast part page has a DOWNLOAD button that sends `POST /f/<id>/go` (htmx) with a Cloudflare Turnstile token. The server replies with an `HX-Redirect` header pointing to the file.

FF Grabber opens each part page in an iframe on the same fuckingfast tab. The page runs its own flow, Turnstile included, in your browser. The script clicks DOWNLOAD, reads the link from `HX-Redirect` and cancels the redirect, so no download starts. The site opens an ad on the first click, so the script clicks twice and blocks the ad popup.

The paste is read straight from the page after PrivateBin decrypts it. Nothing is sent anywhere else.

## Compatibility

- Chrome, Edge, Brave, Opera and other Chromium browsers.
- Firefox.
- Tampermonkey and Violentmonkey. Greasemonkey 4 should work in console mode.

The interface is in Portuguese when the browser language is Portuguese, and in English otherwise.

## Troubleshooting

- **The panel doesn't show up on the paste.** Wait for the paste to decrypt. If you use the userscript, check that it is enabled and, on Chromium, that *Allow User Scripts* is on.
- **Every part times out.** Open one part page by hand and see whether Cloudflare shows a challenge. Pass it, then click *Retry failed*.
- **HTTP 429.** The server is rate limiting. The script waits 10 s and tries once more. Use 1 or 2 at a time.
- **The page freezes with DevTools open.** fuckingfast has an anti-debugger script. Close DevTools after pasting the script.
- **The links weren't copied at the end.** Browsers only allow clipboard access while the tab has focus. Use **Copy links**.

## Credits

Based on the idea of [fitgirl-ff-link-extractor](https://github.com/zouhirdev/fitgirl-ff-link-extractor) by zouhirdev, a Python/Selenium app. FF Grabber is a separate JavaScript implementation for the browser.

Not affiliated with FitGirl Repacks or fuckingfast.co.

## License

[MIT](LICENSE)
