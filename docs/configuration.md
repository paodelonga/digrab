# Configuration

Digrab has one setting in the panel, and everything else is fixed in the script. Below: what you can change, and the numbers behind what the panel does.

Português: [configuração](configuration.pt-BR.md).

## Panel options

| Option | Values | Default |
| --- | --- | --- |
| Parts at a time | 1, 2, 3, 4, 6, 8 | 2 |

Other controls act on a run: **Start**, **Pause**, **Resume**, **Retry failed**, **Copy N links**, **Save as .txt**, the filter box, **All** and **None**, **Copy part list**, the *Collapse* button and **Recent**. They are described in the [user guide](user-guide.md#the-panel).

The interface language follows the browser: Portuguese for `pt-*`, English for everything else.

## Addresses

| Address | What it does |
| --- | --- |
| `https://fuckingfast.co/<id>#digrab=<list>` | A list handed to the fuckingfast tab. `<list>` is URL-encoded JSON with the part links and a nonce. Digrab makes this address when you click **Get direct links**. A list that did not come from your FitGirl tab waits for **Start**; the *Open it here* link counts as coming from it. Only fuckingfast part pages are kept, at most 500. |
| Any supported page with `#digrab-demo` | A simulated run with sample links, a captcha moment and a rate-limit wait. Nothing is downloaded. |

## Timing and limits

These are fixed in the script. They are listed so that what you see in the panel makes sense.

### Per part

| What | Value |
| --- | --- |
| Time allowed for one part | 60 s |
| Time allowed while the part waits for you (captcha, Cloudflare check) | 5 min |
| First click on DOWNLOAD | 0.6 s after the page loads |
| Second click | 1.5 s after the first |
| Click again if nothing happened | every 8 s, up to 6 clicks |
| The frame turns purple | after 15 s without an answer |
| Automatic retries of failed parts, at the end | 1 pass, one part at a time |

### Rate limit (HTTP 429)

| What | Value |
| --- | --- |
| First pause | 15 s |
| The pause doubles while limits keep coming, up to | 120 s |
| A `Retry-After` from the server is followed, up to | 15 min |
| Parts at a time after a limit | halved |
| A part that is limited this many times counts as failed | 8 |

### Run and lists

| What | Value |
| --- | --- |
| Unexpected pages in a row that stop the run | 3 |
| Parts in one list | 500 |
| Runs kept in Recent | 15 |
| Links kept per run in Recent | 2,000 |

## Where the data is

Recent is stored in `localStorage` of the site the panel runs on, under the key `digrab:history`. It never leaves your browser.
