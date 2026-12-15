# Resolving a part

A part is one fuckingfast page, `https://fuckingfast.co/<id>`, optionally followed by `#<file name>`. Resolving it means getting the direct link, `https://dl.fuckingfast.co/dl/<token>`, without starting a download.

## What the site does

- The part page has a DOWNLOAD button. It is an htmx button: `hx-post="/f/<id>/go"`, sent with a Cloudflare Turnstile token.
- The first click opens an ad with `window.open`. The second click sends the POST.
- The answer carries the direct link in the `HX-Redirect` header. The page would follow it and start the download.
- Too many requests in a row end in HTTP 429 with a short "rate limited" page. It is often seen after about 100 parts.
- A page titled "Just a moment" is a Cloudflare check. It is for the user to pass.

## What Digrab does

Each part is opened in an iframe of the same origin, on the fuckingfast tab. The page runs its own flow in the user's browser, Turnstile included. The class that drives one part is `PartAttempt` (the section "one part" of the script).

1. **Load.** The frame loads the part page. `onPartPageLoad()` tells what the page is: a normal part, a removed file, a Cloudflare check or an odd page.
2. **Watch.** `listenToHtmx()` follows the page's htmx requests. A request in flight stops further clicks. Every way a request can end (error, timeout, abort) frees the next one.
3. **Read.** On `htmx:beforeOnLoad` (capture phase) the script reads `HX-Redirect`. If it is a direct link, `take()` keeps it and `preventDefault()` cancels the redirect, so no download starts.
4. **Click.** `scheduleClicks()` clicks DOWNLOAD: first after `firstClick` (0.6 s), the second `secondClick` (1.5 s) later, then again every `clickEvery` (8 s) if nothing happened, up to `maxClicks` (6).
5. **Safety net.** `installSafetyNet()` replaces `window.open` and `fetch` in the frame, so a link that comes through either is taken too, and the ad popup never opens. An old layout that carries the link in the HTML is handled by `takeOldLayoutLink()`.
6. **Finish.** `take()` accepts only an `https` link on a `fuckingfast.co` host that starts with `dl.` or whose path starts with `/dl/`. `finish()` ends the part with `{ url }` or `{ error }`.

## When it does not go through

| Situation | What happens |
| --- | --- |
| A part stalls for 15 s (`attentionAfter`) | The frame turns purple and grows to full size. The part waits for the user, up to 5 min (`attentionTimeout`). A minimized panel opens by itself. |
| A Cloudflare check | The same, with the title "Just a moment" as the signal. A second check on the same part is flagged too. |
| HTTP 429 | One pause shared by all parts: 15 s, doubling up to 120 s, or the server's `Retry-After` up to 15 min. The number of parts at a time is halved, and the part goes back to the queue. After 8 limits a part counts as failed. |
| 3 odd pages in a row (`siteChangedAfter`) | The run stops with a message that the site may have changed, instead of failing the whole list. |
| 60 s with no answer (`timeout`) | The part fails with "Timed out". |
| A removed file | The part fails and is not retried. |

Failed parts get one automatic retry at the end (`retries`), one at a time.

## Anti-bot

Digrab behaves like a person in their own browser: the site's own flow, its timers, a few parts at a time. It does not solve captchas or get around a check. When one appears, the user is asked, and the part waits.
