// ==UserScript==
// @name              Digrab
// @name:pt-BR        Digrab
// @namespace         https://github.com/paodelonga/digrab
// @version           3.1.1
// @description       Gets the direct download links (dl.fuckingfast.co) for the parts listed on a FitGirl game page or paste.
// @description:pt-BR Pega os links diretos de download (dl.fuckingfast.co) das partes listadas na página do jogo ou na paste da FitGirl.
// @author            paodelonga
// @license           MIT
// @homepageURL       https://github.com/paodelonga/digrab
// @supportURL        https://github.com/paodelonga/digrab/issues
// @updateURL         https://github.com/paodelonga/digrab/releases/latest/download/digrab.user.js
// @downloadURL       https://github.com/paodelonga/digrab/releases/latest/download/digrab.user.js
// @icon              data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0OCA0OCI+PHRpdGxlPkRpZ3JhYjwvdGl0bGU+PHBhdGggZmlsbD0iIzI1NjNlYiIgZD0iTTAgMTkuNEMwIDIuOTEgMi45MSAwIDE5LjQgMEwyOC42IDBDNDUuMDkgMCA0OCAyLjkxIDQ4IDE5LjRMNDggMjguNkM0OCA0NS4wOSA0NS4wOSA0OCAyOC42IDQ4TDE5LjQgNDhDMi45MSA0OCAwIDQ1LjA5IDAgMjguNloiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwIC0wLjM3NSkiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSI1LjgiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgZD0iTTEyIDEwLjVMMTIgMjMuNzdBNiA2IDAgMCAwIDEzLjc2IDI4LjAxTDI0IDM4LjI1TTI0IDE2LjVMMjQgMzguMjVNMzYgMjIuNUwzNiAyMy43N0E2IDYgMCAwIDEgMzQuMjQgMjguMDFMMjQgMzguMjUiLz48L3N2Zz4=
// @icon64            data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAABmJLR0QA/wD/AP+gvaeTAAAGAElEQVR4nOWbXWwUVRTHf+fubj/YKoJtafEDH1oQSBoR6APqgx9RQWOIIAmJTdCiTUz0QYwv+GIIUR4Ij0qRplGrUdIQH5AIKgkaH/hIQL6aFo2JCAttooXtbrfTnePDQllKZzuznZ3d6u+tc2fm/M+/986ee2eu4JGmllg0FQktVJHFCg0o9yBaC9QAEWAmAEqVCBGFMiDqNc51hgRGVLEQ4tePDQIWyhWQfoS/ROkT9Gy5lT7362d1Q14CiJuTGlqvLDHKOhV5HFgKhL3lERijoMcUDonh675dtScmuyCnAY0bB14E3YzysH8ag0PgOCpbezuq9+Y453YWvt5fb43yuQhPFE5eoPwQDtFyrr3m0viG2wxYsPFyk61mH3BvINKC40IonV7V01l3KvvgLQY8sOFKXSQkR4D7ApUWHBfFkubeT6v/unHAZLeGjXTx300eYK6WaWf2gTEDGl+9vOY/NOadUZ6a3zqw+safN3uAmM1FEVQEbHQsV4GxB99JLzeZVWVY2hgGhWPnLf6Jq986C4vRJX27ak+EAdSW9e5KogxrHqngvfVRohWZi+JJZcuXcfb+kiqI1oJgm7XACQOgIq7H/sMNEbZuqBpLHqCqUvjglTtoXhDxX2iBEOVxANPUEouC+0rvjecrMRP0FiPw2rOVvgksNCra3NQSi5rhsvBiPNT299eEHNvm1Tq3lSDhRDi0wKjai7xcFTL5tZUkwkKDmIZi6ygWxtBogPpiCykWalMfBq0rRvCSqCOEujBQHXTc0qkjtNaoSKC/XaVVR0ilEdWKIEOWVB2hlBugPMiYJVVHSBEMKLE6oiJwA0qMcoP8rw2oCKOUFVtFPvhUR5SHgWk1gwFf64hpN31h+XznOmJZo/c6YtoZ0LbKuY5oW+W9jph2BvhdR0w7A/yuIzxfkrKc28ojHlZW86SizDlGLm1OeDZg4Krt2FYz0zBnVuE6Vf1sQ/WdzvfvH3TW5oRntRcG0o5tIvDWCzM8i3DLmy/MQHJ0slzanPBswM9ncvezlx6roG2l/7O6tpWVrH0098R1Mm0T4dmAw6dHSFm5q65Na6K+mtC2spJNa3J/ZTM8ovx0ZsTzvT0bEE8qXxwanvQ8v0xwkzxA16Fh4knv5XBeT6yPv01yNTF5sKma4Db5wYSyc38irxgG8Pzk+Dtu8/aua6RdPHTzNcFt8mkbNrVfy3cylDYI3gcOcPjUCNv2uPsizasJbpMH2LZniMOn80oBIBW6e8m77wB5rQue+H2UEUtZsWjyGfWKRWWMWMrieWFmRiceeVcTSmWZuE5+e/cQu79LetI8jmvS2NofA+ZM5S5e/mNp27lkzdU2nu3dQ+zcP6XkAS4ZYMqL8Tv3J/nwa3fDwY9afsfehB/JAwz7YgBAxwH3JkyFHXsTfLQvvyf+bSgpoyKT/6i7pONAku3dhTNhe/eQf8kDCCkjqr70pRt4GQ5e8LHbZ6FJA/T7fFffh4Ov3T4LQS4bEWK+3xn/hoPv3T4LhZhRlYIYAJnhMBUTfPqpc0SEmBHoK1gE8jeh0MkDqNJrMJwtaBS8mxBE8gBq02MqhkfPAqOFDubWhKCSB6xExOox1/fYHA8i4mQmBJg8onL0YvvcROZLUfTHQKKSMeH9rjjJkZvT12RKeb8rHljyACr8CFP4WHqq3FUlLG3IvMo61mcxOBTsR1Ki9kO9HXNOjq2xNm7sPz5dN0d5Rjna11HTDFlLYqKypXiKgkWFsVxvWWVvbO3/HngycEWBogf7dtc+feOvW2bgVlpfBv4MXFNwXBTLvJJ94BYD/uisjYXS6eeAC4HKCoY/bULPZO8YgwmWxXs6605ZaV2O8H1w2gqNHrTS2vzb7tmnx7fkfJ07v3VgtY1uFlhWOHEFRDmqRrae/6T6G6dTXL3PztQJoXVgPwGynBLePC0qR1Q4FEqPfjV+l+hEeH6h39QSiw6Vhx4UmweNMF+VOoR6oFYgrJnt80ZgBlCumS31Vd5zASAuYAEphQRgCwxqZu5yBeWSGC6p0qs2PYmI1XOxfa6nxYN/AYzlV43u1Br5AAAAAElFTkSuQmCC
// @match             https://fitgirl-repacks.site/*
// @match             https://paste.fitgirl-repacks.site/*
// @match             https://fuckingfast.co/*
// @include           https://fitgirl-repacks.site/*
// @include           https://paste.fitgirl-repacks.site/*
// @include           https://fuckingfast.co/*
// @grant             none
// @run-at            document-idle
// @noframes
// @compatible        chrome
// @compatible        firefox
// @compatible        edge
// @compatible        opera
// @compatible        brave
// ==/UserScript==

/*
 * Digrab
 * https://github.com/paodelonga/digrab
 *
 * EN: Runs as a userscript (Tampermonkey, Violentmonkey) or pasted into the
 *     browser console. See README.md.
 * PT: Roda como userscript (Tampermonkey, Violentmonkey) ou colado no console
 *     do navegador. Veja README.pt-BR.md.
 *
 * How a part is resolved: the part page is loaded in a same-origin iframe and
 * the page runs its own flow (Turnstile + POST /f/<id>/go). The script reads
 * the link from the HX-Redirect response header and cancels the redirect, so
 * no download starts.
 */
(function digrab() {
  'use strict';
  if (window.top !== window) {
    return;
  }
  if (window.__digrab) {
    return window.__digrab.show();
  }

  // ------------------------------------------------------------------- types
  // The data the script passes around, described once (the checker reads these).

  /** @typedef {'pending' | 'run' | 'att' | 'ok' | 'fail'} PartStatusValue One of the PART_STATUS values. */

  /** @typedef {(text: string, status: PartStatusValue) => void} OnState Reports what a part is doing. */

  /** @typedef {Node | string | number | boolean | null | undefined} Child What createElement can put in an element. */

  /**
   * One part of a list, with the elements that show it.
   * @typedef {object} Part
   * @property {string} link The part page address, as given.
   * @property {string} file The file name shown for it.
   * @property {PartStatusValue} status
   * @property {string | null | undefined} url The direct link, once resolved.
   * @property {string | null | undefined} error Why it failed.
   * @property {string | null} [code] A short reason ('removed', 'nobutton', ...) the retry logic reads.
   * @property {HTMLElement} dot
   * @property {HTMLElement} nameElement
   * @property {HTMLElement} statusElement
   * @property {HTMLElement} row
   */

  /**
   * A part as the list on a FitGirl page shows it.
   * @typedef {object} ListItem
   * @property {string} link
   * @property {string} file
   * @property {boolean} checked
   * @property {HTMLInputElement} box
   * @property {HTMLElement} row
   */

  /**
   * The box around a part frame, with a way to stop watching its size.
   * @typedef {HTMLElement & { release: () => void }} PartFrameBox
   */

  /**
   * How many parts are resolved, failed and still to go.
   * @typedef {object} PartCounts
   * @property {number} total
   * @property {number} resolved
   * @property {number} failed
   * @property {number} left
   */

  /**
   * How a run on the fuckingfast tab starts.
   * @typedef {object} FuckingfastRunOptions
   * @property {boolean} [demo] Simulate the parts instead of opening them.
   * @property {boolean} [autostart] Start at once (a confirmed list, or the demo).
   * @property {Promise<boolean> | null} [waitConfirm] The FitGirl tab's confirmation of the list.
   * @property {number} [capped] The cap applied to a list that was too long.
   */

  /**
   * How one try at a part ended.
   * @typedef {object} PartResult
   * @property {string} [url] The direct link, when it worked.
   * @property {string} [title] The title of the part page.
   * @property {string} [error] What to show when it did not.
   * @property {string} [code]
   * @property {number} [status] The HTTP status, when the server refused.
   * @property {number} [retryAfter] How long to pause, in ms, when the server said so.
   * @property {boolean} [cancelled] The user stopped it.
   */

  /**
   * A try in progress: wait for its result, or cancel it.
   * @typedef {object} AttemptHandle
   * @property {Promise<PartResult>} promise
   * @property {() => void} cancel
   */

  /**
   * A finished run, as kept in Recent and sent to the FitGirl tab.
   * @typedef {object} RecentEntry
   * @property {number} id
   * @property {number} at When it ended (ms since the epoch).
   * @property {string} game
   * @property {number} total How many parts the run had.
   * @property {number} ok How many links it got.
   * @property {string[]} links
   */

  /**
   * The state of a run on the fuckingfast tab.
   * @typedef {object} RunState
   * @property {Part[]} parts
   * @property {string} phase One of the RUN_PHASE values.
   * @property {boolean} isPanelClosed
   * @property {Set<AttemptHandle>} active The tries in progress.
   * @property {number[]} times How long each resolved part took (ms).
   * @property {number} conc How many parts go at a time.
   * @property {string} prefix The file-name start the parts share.
   * @property {string} game
   * @property {number} cooldownUntil When the rate-limit pause ends (ms since the epoch).
   * @property {number} backoff The current pause length (ms).
   * @property {number} badPages Parts in a row that showed an unexpected page.
   * @property {boolean} siteChanged
   * @property {number} [run] Counts the runs, so a late result can tell it is stale.
   * @property {number} [runId] The id the run is saved under.
   */

  // ------------------------------------------------------------------ config
  /** @type {Record<string, number>} */
  const CFG = {
    concurrency: 2,         // parts resolved at the same time
    timeout: 60_000,        // max time per part
    retries: 1,             // extra passes, one at a time, over failed parts
    firstClick: 600,        // first click on DOWNLOAD (the site opens an ad on this one)
    secondClick: 1_500,     // second click, the one that asks for the link
    clickEvery: 8_000,      // click again if nothing happened
    maxClicks: 6,
    attentionAfter: 15_000, // highlight the frame if a part stalls (likely a captcha)
    backoff429: 15_000,     // first pause after HTTP 429; doubles while it keeps happening
    backoffMax: 120_000,
    rateRetries: 8,         // a part that hits the rate limit this many times counts as failed
    retryAfterMax: 900_000, // longest pause taken from a Retry-After header
    attentionTimeout: 300_000, // max time per part while it waits for you (captcha)
    siteChangedAfter: 3,    // stop after this many parts in a row show an unexpected page
  };
  // Tests shorten the waits through this hook; nothing sets it in normal use.
  // Only known keys with sane numbers are taken.
  // Each key has its own range, so not even a hostile page script can turn this into a
  // click storm or hundreds of frames.
  const TEST_CFG = window.__digrabTestConfig;
  /** @type {Record<string, { min: number, max: number }>} */
  const RANGE = {
    concurrency: { min: 1, max: 8 },
    retries: { min: 0, max: 3 },
    maxClicks: { min: 1, max: 20 },
    rateRetries: { min: 1, max: 20 },
    siteChangedAfter: { min: 1, max: 20 },
    clickEvery: { min: 100, max: 600_000 },
    secondClick: { min: 50, max: 600_000 },
  };
  const DEFAULT_TEST_RANGE = { min: 0, max: 3_600_000 }; // any other wait: up to an hour
  /**
   * Takes the test hook's values for the known keys, each only inside its range.
   * @param {Record<string, number> | undefined} testConfig
   */
  function applyTestConfig(testConfig) {
    if (!testConfig || typeof testConfig !== 'object') {
      return;
    }
    for (const [key, value] of Object.entries(testConfig)) {
      const { min, max } = RANGE[key] ?? DEFAULT_TEST_RANGE;
      if (key in CFG && Number.isFinite(value) && value >= min && value <= max) {
        CFG[key] = value;
      }
    }
  }
  applyTestConfig(TEST_CFG);
  const HASH_KEY = 'digrab=';

  // ------------------------------------------------------------ named values
  // Every other number the script uses, with its unit. CFG above holds the ones tests shorten.
  const MS_PER_SECOND = 1_000;
  const SECONDS_PER_MINUTE = 60;
  const PERCENT = 100;
  const HTTP_STATUS = Object.freeze({ FIRST_ERROR: 400, TOO_MANY_REQUESTS: 429 });
  const TIMING = Object.freeze({
    LABEL_RESET_MS: 1_500, // a button says "Copied" this long, then shows its label again
    DOUBLE_CLICK_GUARD_MS: 1_500, // a second click on "Get direct links" this soon is ignored
    SAVED_FILE_URL_LIFETIME_MS: 5_000, // the blob URL of a saved .txt is released after this
    REOPEN_DOUBLE_CLICK_GRACE_MS: 600, // a double click right after opening does not collapse again
    PASTE_DECRYPT_WAIT_MS: 20_000, // PrivateBin decrypts after load: wait this long for the links
    FRAME_GROW_SETTLE_MS: 350, // the frame grows with a transition; center the captcha after it
    REQUEST_RECHECK_MS: 2_000, // while a request is in flight, look again this much later
    TURNSTILE_LOAD_TIMEOUT_MS: 6_000, // never wait forever on a blocked or slow script
    COOLDOWN_TICK_MS: 1_000, // the pause countdown in the note
    COOLDOWN_POLL_MS: 250, // how often a waiting part checks for a free slot
    FRAMES_CLOSE_DELAY_MS: 400, // the next part starting right away should not make the frames blink
    DRAG_SCROLL_TICK_MS: 16, // how often a drag at the edge of the part list scrolls it
  });
  // A drag at the edge of the part list, or beyond it, scrolls it: faster the further the pointer goes.
  const DRAG_SCROLL = Object.freeze({
    EDGE_PX: 16, // the strip inside each edge that already scrolls
    DISTANCE_PER_STEP_PX: 4, // each tick scrolls 1px for this much distance into the strip and beyond
    MAX_STEP_PX: 24,
  });
  // The captcha widget sizes itself as it loads, so it is centered more than once.
  const CAPTCHA_CENTER_DELAYS_MS = Object.freeze(Object.values({ atOnce: 0, early: 400, late: 1_200 }));
  const LIMITS = Object.freeze({
    FILE_NAME_LENGTH: 300,
    SAVED_FILE_NAME_LENGTH: 80,
    MIN_FILES_FOR_PREFIX: 2, // a common file-name prefix needs at least two files
    MIN_PREFIX_LENGTH: 8, // shorter shared starts are coincidence, not a game name
    RECENT_LINKS_PER_RUN: 2_000,
    RECENT_GAME_NAME_LENGTH: 200,
    PAGE_TEXT_SAMPLE_LENGTH: 300, // enough to tell a "File Not Found" page apart
    ERROR_TEXT_LENGTH: 100,
    NONCE_BYTES: 16,
    NONCE_MAX_LENGTH: 64,
    CLICKS_BEFORE_RETRY_LABEL: 2, // the first two clicks are the normal flow (ad, then the link)
    MIN_CAPTCHA_HEIGHT_PX: 140, // a Turnstile widget is at least this tall while it loads
    SEQUENCE_PER_ATTEMPT: 100, // demo: a retried part behaves like a different one
  });
  // eslint-disable-next-line no-magic-numbers -- this list is the named constant
  const CONCURRENCY_CHOICES = Object.freeze([1, 2, 3, 4, 6, 8]);
  const DOUBLE = 2; // a rate-limit pause doubles while limits keep coming
  const HALVE = 2; // the number of parts at a time halves on each limit
  const HEX_RADIX = 16;
  const TWO_DIGITS = 2; // zero-padded seconds and part numbers
  // The htmx events that end a request, however it ends.
  const HTMX_REQUEST_END_EVENTS = Object.freeze(['htmx:afterRequest', 'htmx:sendError', 'htmx:timeout', 'htmx:sendAbort']);
  const EVENT_HANDLER_PREFIX = 'on'; // h() turns an "onclick" attribute into a listener

  // The phase of a run on the fuckingfast tab. A run is in exactly one of them, so states that
  // cannot happen (stopping a run that never started) cannot be written down either.
  const RUN_PHASE = Object.freeze({
    IDLE: 'idle', // nothing started yet
    RUNNING: 'running',
    STOPPING: 'stopping', // Pause was pressed; the parts in progress are being cancelled
    STOPPED: 'stopped', // paused by the user (or stopped by a site change); Resume continues
    FINISHED: 'finished', // every part went through the queue
  });
  // The status of one part. The values double as the CSS class of its status dot.
  const PART_STATUS = Object.freeze({
    QUEUED: 'pending',
    WORKING: 'run',
    NEEDS_YOU: 'att', // a captcha or a check the user has to solve
    RESOLVED: 'ok',
    FAILED: 'fail',
  });
  // Part links: fuckingfast.co/<id>, optionally #<file name>. File names can hold ( ) [ ] ',
  // so those are allowed inside a link and only trimmed when they trail it unbalanced.
  const FF_RE = /https?:\/\/(?:www\.)?fuckingfast\.co\/[^\s"<>]+/gi;
  const PART_PATH_RE = /^\/[A-Za-z0-9]+$/;
  const MAX_PARTS = 500;
  const VIEW_W = 640; // width a part page is laid out at before it is scaled into its thumbnail
  const DL_RE = /https:\/\/dl\.fuckingfast\.co\/[^\s"'<>\\]+/;
  const IS_USERSCRIPT = typeof GM_info !== 'undefined' || typeof GM !== 'undefined';
  const SOURCE = `(${digrab.toString()})();`;

  // The symbol on the button of the title bar: a minus collapses the panel, a plus expands it again.
  const COLLAPSE_GLYPH = Object.freeze({ COLLAPSE: '–', EXPAND: '+' });

  // The Digrab symbol, drawn on a 48 unit grid: the same geometry as @icon (check compares them).
  // The strands sit a little higher than their construction so that their box is centred in the tile.
  const BRAND_MARK = Object.freeze({
    NAMESPACE: 'http://www.w3.org/2000/svg',
    VIEW_BOX: '0 0 48 48',
    TILE_PATH: 'M0 19.4C0 2.91 2.91 0 19.4 0L28.6 0C45.09 0 48 2.91 48 19.4L48 28.6C48 45.09 45.09 48 28.6 48L19.4 48C2.91 48 0 45.09 0 28.6Z',
    STRANDS_PATH: 'M12 10.5L12 23.77A6 6 0 0 0 13.76 28.01L24 38.25M24 16.5L24 38.25M36 22.5L36 23.77A6 6 0 0 1 34.24 28.01L24 38.25',
    STRANDS_TRANSFORM: 'translate(0 -0.375)',
    STRANDS_WIDTH: '5.8',
    STRANDS_LINECAP: 'round',
  });

  // ------------------------------------------------------------------- i18n
  const STRINGS = {
    pt: {
      collapse: 'Recolher', expand: 'Expandir', close: 'Fechar',
      reading: 'Procurando os links...',
      noLinks: 'Nenhum link do fuckingfast.co nesta página.',
      found: (/** @type {number} */ count) => `${count} parte${count === 1 ? '' : 's'} do FuckingFast. Marque as que você quer baixar.`,
      filter: 'Filtrar (ex.: part0, optional)',
      all: 'Todas', none: 'Nenhuma',
      go: (/** @type {number} */ count) => `Obter links diretos (${count})`,
      goNone: 'Marque pelo menos uma parte',
      popupBlocked: 'O navegador bloqueou a nova aba. ',
      openHere: 'Abra ela aqui',
      openedUS: (/** @type {number} */ count) => `A aba do FuckingFast já está aberta e processando ${count} parte${count === 1 ? '' : 's'}, acompanhe por ela.`,
      consoleStep: 'Na nova aba aperte: F12, aba Console, Ctrl+V e Enter. ',
      scriptCopied: 'O script já foi copiado para a área de transferência, basta colar. ',
      scriptNotCopied: 'Não consegui copiar o Script, use o botão abaixo. ',
      allowPasting: 'Na primeira vez o navegador pede para digitar "allow pasting" e dar Enter.',
      copyScript: 'Copiar script', copied: 'Copiado', copyFailed: 'Não copiou',
      shiftTip: 'Arraste para marcar ou desmarcar várias. Shift+clique marca um intervalo.',
      copyList: 'Copiar lista de partes',
      wrongSite: 'Abra a página de um jogo da FitGirl, uma paste da FitGirl ou uma página do fuckingfast.co.',
      history: 'Recentes',
      historyEmpty: 'Os links que você obtiver aparecem aqui.',
      historyNote: 'Links antigos podem parar de funcionar; se isso acontecer, rode de novo.',
      historyItem: (/** @type {number} */ readyCount, /** @type {number} */ total) => `${readyCount} de ${total} link${total === 1 ? '' : 's'}`,
      clearHistory: 'Limpar', copyShort: 'Copiar',
      inputHelp: 'Cole os links do fuckingfast.co, um por linha (o texto inteiro da paste também serve).',
      linksCount: (/** @type {number} */ count) => `${count} link${count === 1 ? '' : 's'}`,
      begin: 'Iniciar',
      queued: 'Na fila', queuedRetry: 'Na fila (nova tentativa)',
      opening: 'Abrindo', checking: 'Verificando',
      retrying: (/** @type {number} */ attempt, /** @type {number} */ maxAttempts) => `Nova tentativa (${attempt}/${maxAttempts})`,
      requesting: 'Obtendo o link', ready: 'Pronta', stopped: 'Pausada',
      timeout: 'Tempo esgotado',
      leftSite: 'A página da parte abriu outro site (pode ser o download ou um anúncio). Tente de novo.',
      removed: 'Arquivo removido',
      noButton: 'Página diferente do esperado: abra a parte no navegador para ver.',
      siteChanged: 'Várias partes seguidas mostraram uma página diferente do esperado, então parei. O site pode ter mudado: abra uma parte no navegador para conferir.',
      cfCheck: 'Cloudflare: clique no quadro',
      stuck: 'Travou, veja se tem algum Captcha no quadro',
      wait429: (/** @type {number} */ seconds) => `Aguardando: ${seconds}s`,
      rateLimited: 'O FuckingFast limitou as requisições (HTTP 429)',
      cooldown: (/** @type {number} */ seconds, /** @type {number} */ count) => `O FuckingFast limitou as requisições. Aguardando ${seconds}s para continuar com ${count} parte${count === 1 ? '' : 's'} por vez.`,
      runDone: (/** @type {number} */ readyCount, /** @type {number} */ total) => `Links prontos: ${readyCount} de ${total}. `,
      fromLink: (/** @type {number} */ count) => `Lista recebida pelo link (${count} parte${count === 1 ? '' : 's'}). Confira e clique em Iniciar.`,
      capped: (/** @type {number} */ count) => ` Só as primeiras ${count} partes foram carregadas.`,
      noValidLinks: 'O link trouxe uma lista, mas nenhum item é uma página de parte do fuckingfast.co (fuckingfast.co/<id>). Nada foi aberto.',
      demoBadge: 'Demo',
      demoNote: 'Modo demonstração: links de exemplo, nenhuma página de parte é aberta e nada é baixado. Quando carrega, o captcha é o widget real da Cloudflare com a chave de teste oficial.',
      framesHint: 'Se aparecer um Captcha aqui, clique nele.',
      perTime: (/** @type {number} */ count) => `${count} parte${count === 1 ? '' : 's'} por vez`,
      perTimeTitle: 'Quantas partes ao mesmo tempo',
      statOk: 'prontas', statFail: 'falhas', statLeft: 'restantes', statEta: 'faltando',
      start: 'Iniciar', stop: 'Pausar', resume: 'Continuar',
      retryFails: (/** @type {number} */ count) => `Tentar de novo (${count})`,
      copyLinks: (/** @type {number} */ count) => `Copiar ${count} link${count === 1 ? '' : 's'}`,
      save: 'Salvar como .txt',
      working: 'Processando. Deixe esta aba aberta (o painel pode ser recolhido). Quadro roxo precisa de um clique seu.',
      background: 'A aba está em segundo plano e o navegador pode ficar um pouco lento.',
      retryPass: (/** @type {number} */ count) => `Tentando de novo ${count} parte${count === 1 ? '' : 's'}, uma de cada vez.`,
      stoppedNote: 'Pausado. "Continuar" retoma de onde parou.',
      allDone: 'Terminou. ',
      someFailed: (/** @type {number} */ readyCount, /** @type {number} */ total) => `${readyCount} de ${total} prontas. `,
      linksCopied: (/** @type {number} */ count) => `${count} link${count === 1 ? '' : 's'} copiado${count === 1 ? '' : 's'}, agora é só colar no seu gerenciador de downloads :)`,
      useButtons: 'Use "Copiar" ou "Salvar como .txt" para pegar os links.',
      retryHint: ' As partes que falharam podem ser tentadas de novo em "Tentar de novo".',
      confirmClose: 'O Digrab ainda está rodando. Parar e fechar?',
      linkCopied: 'Link copiado',
      failedLine: 'FALHOU', notProcessed: 'não processada',
    },
    en: {
      collapse: 'Collapse', expand: 'Expand', close: 'Close',
      reading: 'Looking for links...',
      noLinks: 'No fuckingfast.co links on this page.',
      found: (/** @type {number} */ count) => `${count} FuckingFast part${count === 1 ? '' : 's'}. Tick the ones you want.`,
      filter: 'Filter (e.g. part0, optional)',
      all: 'All', none: 'None',
      go: (/** @type {number} */ count) => `Get direct links (${count})`,
      goNone: 'Tick at least one part',
      popupBlocked: 'The browser blocked the new tab. ',
      openHere: 'Open it here',
      openedUS: (/** @type {number} */ count) => `The fuckingfast tab is open and working on ${count} part${count === 1 ? '' : 's'}. Follow it there.`,
      consoleStep: 'In the new tab: F12, Console tab, Ctrl+V, Enter. ',
      scriptCopied: 'The script is already in your clipboard. ',
      scriptNotCopied: 'Could not copy the script, use the button below. ',
      allowPasting: 'The first time, the browser asks you to type "allow pasting".',
      copyScript: 'Copy script', copied: 'Copied', copyFailed: 'Couldn’t copy',
      shiftTip: 'Drag to tick or untick several. Shift+click ticks a range.',
      copyList: 'Copy part list',
      wrongSite: 'Open a FitGirl game page, a FitGirl paste or a fuckingfast.co page.',
      history: 'Recent',
      historyEmpty: 'Links you grab show up here.',
      historyNote: 'Old links may stop working; if so, run it again.',
      historyItem: (/** @type {number} */ readyCount, /** @type {number} */ total) => `${readyCount} of ${total} link${total === 1 ? '' : 's'}`,
      clearHistory: 'Clear', copyShort: 'Copy',
      inputHelp: 'Paste the fuckingfast.co links, one per line (the whole paste text works too).',
      linksCount: (/** @type {number} */ count) => `${count} link${count === 1 ? '' : 's'}`,
      begin: 'Start',
      queued: 'Queued', queuedRetry: 'Queued (retry)',
      opening: 'Opening', checking: 'Checking',
      retrying: (/** @type {number} */ attempt, /** @type {number} */ maxAttempts) => `Retrying (${attempt}/${maxAttempts})`,
      requesting: 'Asking for the link', ready: 'Done', stopped: 'Paused',
      timeout: 'Timed out',
      leftSite: 'The part page went to another site (the download or an ad). Try again.',
      removed: 'File removed',
      noButton: 'Unexpected page: open the part in the browser to check it.',
      siteChanged: 'Several parts in a row showed an unexpected page, so the run stopped. The site may have changed: open a part in the browser to check.',
      cfCheck: 'Cloudflare: click the frame',
      stuck: 'Stuck, check the frame for a captcha',
      wait429: (/** @type {number} */ seconds) => `Waiting: ${seconds}s`,
      rateLimited: 'FuckingFast is rate limiting (HTTP 429)',
      cooldown: (/** @type {number} */ seconds, /** @type {number} */ count) => `FuckingFast is rate limiting. Waiting ${seconds}s, then continuing with ${count} part${count === 1 ? '' : 's'} at a time.`,
      runDone: (/** @type {number} */ readyCount, /** @type {number} */ total) => `Links ready: ${readyCount} of ${total}. `,
      fromLink: (/** @type {number} */ count) => `List received from the link (${count} part${count === 1 ? '' : 's'}). Check it and press Start.`,
      capped: (/** @type {number} */ count) => ` Only the first ${count} parts were loaded.`,
      noValidLinks: 'The link carried a list, but none of it is a fuckingfast.co part page (fuckingfast.co/<id>). Nothing was opened.',
      demoBadge: 'Demo',
      demoNote: 'Demo mode: sample links, no part page is opened and nothing is downloaded. When it loads, the captcha is the real Cloudflare widget with its official test key.',
      framesHint: 'If a captcha shows up here, click it.',
      perTime: (/** @type {number} */ count) => `${count} part${count === 1 ? '' : 's'} at a time`,
      perTimeTitle: 'How many parts at the same time',
      statOk: 'done', statFail: 'failed', statLeft: 'left', statEta: 'remaining',
      start: 'Start', stop: 'Pause', resume: 'Resume',
      retryFails: (/** @type {number} */ count) => `Retry failed (${count})`,
      copyLinks: (/** @type {number} */ count) => `Copy ${count} link${count === 1 ? '' : 's'}`,
      save: 'Save as .txt',
      working: 'Working. Keep this tab open (you can collapse the panel). A purple frame needs a click from you.',
      background: 'This tab is in the background and the browser may slow it down.',
      retryPass: (/** @type {number} */ count) => `Retrying ${count} part${count === 1 ? '' : 's'}, one at a time.`,
      stoppedNote: 'Paused. "Resume" picks up where it left off.',
      allDone: 'Finished. ',
      someFailed: (/** @type {number} */ readyCount, /** @type {number} */ total) => `${readyCount} of ${total} done. `,
      linksCopied: (/** @type {number} */ count) => `${count} link${count === 1 ? '' : 's'} copied, paste ${count === 1 ? 'it' : 'them'} into your download manager.`,
      useButtons: 'Use "Copy" or "Save as .txt" to get the links.',
      retryHint: ' Failed parts can be retried with "Retry failed".',
      confirmClose: 'Digrab is still running. Stop and close?',
      linkCopied: 'Link copied',
      failedLine: 'FAILED', notProcessed: 'not processed',
    },
  };
  const TEXT = STRINGS[/^pt/i.test(navigator.language || '') ? 'pt' : 'en'];

  /**
   * ------------------------------------------------------------------ utils
   * @param {number} milliseconds
   * @returns {Promise<void>}
   */
  const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

  /**
   * Trailing punctuation from prose ("see https://…/abc)." or "'https://…/abc',") is not part of the link; a ) or ]
   * is kept when the link itself opened it, as in "Game (v1.2).part01.rar".
   * @param {string} link
   * @returns {string}
   */
  const trimLink = (link) => {
    for (;;) {
      const last = link.slice(-1);
      const pair = { ')': '(', ']': '[' }[last];
      if (/[.,;:'!?]/.test(last) || (pair && link.split(pair).length <= link.split(last).length - 1)) {
        link = link.slice(0, -1);
      } else {
        return link;
      }
    }
  };
  /**
   * Every way links come in (a FitGirl page, pasted text, the #digrab= address) goes through here: http and www
   * become the canonical https://fuckingfast.co, and only part pages (fuckingfast.co/<id>) are kept, so a crafted or
   * odd link cannot point the run elsewhere.
   * @param {string | string[] | undefined} input
   * @returns {string[]}
   */
  const parseLinks = (input) => {
    const text = Array.isArray(input) ? input.join('\n') : String(input ?? '');
    const links = (text.match(FF_RE) || []).map(trimLink).map((link) => link.replace(/^https?:\/\/(?:www\.)?/i, 'https://'));
    return [...new Set(links.filter((link) => isPartLink(link.split('#')[0])))];
  };
  /**
   * Whether a link is a fuckingfast part page: https, the right host and a single path segment.
   * @param {string} link
   * @returns {boolean}
   */
  const isPartLink = (link) => {
    try {
      const url = new URL(link);
      return url.protocol === 'https:' && url.hostname === 'fuckingfast.co' && PART_PATH_RE.test(url.pathname);
    } catch {
      return false;
    }
  };

  // Control and bidi characters never belong in a file name. A %0A in a crafted link would
  // otherwise start a new line in the .txt export (a download manager reads that as input).
  // eslint-disable-next-line no-control-regex -- matching control characters is the point
  const CTRL_RE = /[\u0000-\u001f\u007f-\u009f\u061c\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g;
  /**
   * Text with control characters and runs of whitespace turned into single spaces.
   * @param {unknown} text
   * @returns {string}
   */
  const clean = (text) => String(text ?? '').replace(CTRL_RE, ' ').replace(/\s+/g, ' ').trim();
  /**
   * The file name a part link carries after the #, cleaned, or the part id when it has none.
   * @param {string} link
   * @returns {string}
   */
  const fileNameOf = (link) => {
    const raw = (link.includes('#') ? link.split('#').pop() : link.split('/').pop()) ?? '';
    let name;
    try {
      name = decodeURIComponent(raw);
    } catch {
      name = raw;
    }
    return clean(name).slice(0, LIMITS.FILE_NAME_LENGTH) || raw.slice(0, LIMITS.FILE_NAME_LENGTH);
  };
  /**
   * Safe for a saved file name on every OS, keeping letters of any script (é, ü, 日本).
   * @param {unknown} text
   * @returns {string}
   */
  const safeFileName = (text) => clean(text).replace(/[^\p{L}\p{N}._-]+/gu, '_').replace(/^[_.]+|_+$/g, '').slice(0, LIMITS.SAVED_FILE_NAME_LENGTH) || 'links';

  /**
   * Common prefix of the file names, so the list shows just "part01.rar". Optional files (fg-optional-*.bin) don't
   * share it, so the parts decide when present.
   * @param {string[]} all
   * @returns {string}
   */
  const namePrefix = (all) => {
    const parts = all.filter((name) => /\.part\d+\.rar$/i.test(name));
    const names = parts.length >= LIMITS.MIN_FILES_FOR_PREFIX ? parts : all;
    if (names.length < LIMITS.MIN_FILES_FOR_PREFIX) {
      return '';
    }
    let prefix = names[0];
    for (const name of names) {
      while (prefix && !name.startsWith(prefix)) {
        prefix = prefix.slice(0, -1);
      }
    }
    prefix = prefix.replace(/[^._\-\s]*$/, '');
    return prefix.length >= LIMITS.MIN_PREFIX_LENGTH ? prefix : '';
  };
  /**
   * The file name without the start the parts share (the whole name when it has none).
   * @param {string} name
   * @param {string} prefix
   * @returns {string}
   */
  const shortName = (name, prefix) => (prefix && name.startsWith(prefix) && name.slice(prefix.length)) || name;
  /**
   * The game name a shared file-name start spells out, or an empty string.
   * @param {string} prefix
   * @returns {string}
   */
  const gameName = (prefix) => prefix
    .replace(/fitgirl-repacks\.site/i, '').replace(/[_.]+/g, ' ').replace(/(\s*-+\s*)+$/, '').trim();

  /**
   * A duration written as 45s or 3min 05s.
   * @param {number} milliseconds
   * @returns {string}
   */
  const fmtTime = (milliseconds) => {
    const seconds = Math.max(0, Math.round(milliseconds / MS_PER_SECOND));
    return seconds < SECONDS_PER_MINUTE ? `${seconds}s`
      : `${Math.floor(seconds / SECONDS_PER_MINUTE)}min ${String(seconds % SECONDS_PER_MINUTE).padStart(TWO_DIGITS, '0')}s`;
  };

  /**
   * Calls check until it gives a value or the time is up, and resolves to the last value it gave.
   * @template T
   * @param {() => T} check
   * @param {number} timeout
   * @param {number} [every]
   * @returns {Promise<T>}
   */
  const waitFor = async (check, timeout, every = 300) => {
    const end = Date.now() + timeout;
    for (;;) {
      const result = check();
      if (result || Date.now() > end) {
        return result;
      }
      await sleep(every);
    }
  };

  // Recent runs, kept in this browser only (fuckingfast.co storage). Storage can be
  // blocked or empty (private windows), so every access is guarded.
  const HISTORY_KEY = 'digrab:history';
  const HISTORY_MAX = 15;
  const recent = {
    /**
     * The saved runs, newest first. Storage is shared with the page's own scripts, so every entry is checked on read.
     * @returns {RecentEntry[]}
     */
    list() {
      try {
        const all = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? 'null');
        return Array.isArray(all) ? all.map(cleanEntry).filter((entry) => entry !== null).slice(0, HISTORY_MAX) : [];
      } catch {
        return [];
      }
    },
    /**
     * Saves a run at the top, keeping the last few.
     * @param {RecentEntry} entry
     */
    add(entry) {
      try {
        const all = [entry, ...this.list().filter((savedEntry) => savedEntry.id !== entry.id)].slice(0, HISTORY_MAX);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(all));
      } catch {
        // Ignored: storage full or blocked (private mode): Recent is a convenience, the run itself is unaffected.
      }
    },
    /** Forgets every saved run. */
    clear() {
      try {
        localStorage.removeItem(HISTORY_KEY);
      } catch {
        // Ignored: storage blocked: there is nothing to clear.
      }
    },
  };
  /**
   * A timestamp as a short local date and time.
   * @param {number} timestamp
   * @returns {string}
   */
  const fmtDate = (timestamp) => {
    try {
      return new Date(timestamp).toLocaleString(navigator.language, { dateStyle: 'short', timeStyle: 'short' });
    } catch {
      return '';
    }
  };

  /**
   * Copies text to the clipboard and resolves to whether it worked.
   * @param {string} text
   * @returns {Promise<boolean>}
   */
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Ignored: no clipboard permission or the tab has no focus: try the textarea fallback below.
    }
    try { // fallback for Firefox without focus / older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.append(textArea);
      textArea.select();
      const copied = document.execCommand('copy');
      textArea.remove();
      return copied;
    } catch {
      return false;
    }
  }

  /**
   * Offers text as a file to download.
   * @param {string} name
   * @param {string} text
   */
  function saveFile(name, text) {
    const anchor = document.createElement('a');
    anchor.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    anchor.download = name;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(anchor.href), TIMING.SAVED_FILE_URL_LIFETIME_MS);
  }

  /**
   * createElement('div', { class: 'x', onclick }, 'text', child)
   * @template {keyof HTMLElementTagNameMap} Tag
   * @param {Tag} tag
   * @param {Record<string, unknown>} [attributes]
   * @param {...(Child | Child[])} children
   * @returns {HTMLElementTagNameMap[Tag]}
   */
  function createElement(tag, attributes = {}, ...children) {
    const element = document.createElement(tag);
    for (const [key, value] of Object.entries(attributes)) {
      if (isShown(value)) {
        applyAttribute(element, key, value);
      }
    }
    for (const child of children.flat()) {
      if (isShown(child)) {
        element.append(child instanceof Node ? child : String(child));
      }
    }
    return element;
  }

  /**
   * An SVG element: it needs its namespace, and its attributes are all plain attributes.
   * @param {string} tag
   * @param {Record<string, string>} attributes
   * @returns {SVGElement}
   */
  function createSvgElement(tag, attributes) {
    const element = /** @type {SVGElement} */ (document.createElementNS(BRAND_MARK.NAMESPACE, tag));
    for (const [name, value] of Object.entries(attributes)) {
      element.setAttribute(name, value);
    }
    return element;
  }

  /**
   * The Digrab symbol. Decoration only: the text beside it already names the panel or the button.
   * @returns {SVGElement}
   */
  function createBrandMark() {
    const mark = createSvgElement('svg', {
      class: 'mark', viewBox: BRAND_MARK.VIEW_BOX, 'aria-hidden': 'true', focusable: 'false',
    });
    mark.append(
      createSvgElement('path', { class: 'mark-tile', d: BRAND_MARK.TILE_PATH }),
      createSvgElement('path', {
        class: 'mark-strands', d: BRAND_MARK.STRANDS_PATH, transform: BRAND_MARK.STRANDS_TRANSFORM,
        'stroke-width': BRAND_MARK.STRANDS_WIDTH, 'stroke-linecap': BRAND_MARK.STRANDS_LINECAP,
      }),
    );
    return mark;
  }

  /**
   * null, undefined and false mean "nothing here" (handy in conditional lists).
   * @template T
   * @param {T} value
   * @returns {value is Exclude<T, null | undefined | false>}
   */
  function isShown(value) {
    return value !== null && value !== undefined && value !== false;
  }

  /**
   * Sets one attribute: the class, the inline style, an on... listener, a property or a plain attribute.
   * @param {HTMLElement} element
   * @param {string} key
   * @param {unknown} value
   */
  function applyAttribute(element, key, value) {
    if (key === 'class') {
      element.className = String(value);
    } else if (key === 'style') {
      element.style.cssText = String(value);
    } else if (key.startsWith(EVENT_HANDLER_PREFIX)) {
      element.addEventListener(key.slice(EVENT_HANDLER_PREFIX.length), /** @type {EventListener} */ (value));
    } else if (key in element) {
      Reflect.set(element, key, value);
    } else {
      element.setAttribute(key, String(value));
    }
  }

  /**
   * replaceChildren() turns null/false into the text "null"/"false"; this skips them.
   * @param {HTMLElement} element
   * @param {...(Child | Child[])} children
   */
  const fill = (element, ...children) => {
    // Elements of another document (the demo's frame) are not `instanceof Node` here, and replaceChildren
    // turns the strings and numbers it is given into text by itself.
    element.replaceChildren(...(/** @type {(Node | string)[]} */ (children.flat().filter(isShown))));
  };

  // ---------------------------------------------------------------------- UI
  // Design system: every colour, size, space, radius and duration the panel uses is a token
  // here; components below only reference tokens. (The demo's drawn part page is the one
  // exception: it imitates the third-party site, not the panel.)
  const CSS = `
    :host {
      all: initial;
      /* surfaces, from sunken to raised */
      --surface-0: #0f1115; --surface-1: #15171c; --surface-2: #1e222a; --surface-3: #262b35;
      /* lines */
      --line-soft: #1f232a; --line: #2c313a; --line-strong: #677080; /* strong: field borders, >= 3:1 */
      /* text */
      --text: #e7e9ee; --text-2: #c9d1e0; --text-muted: #9aa3b2; --text-faint: #8b93a1; --text-off: #6b7280; --text-max: #fff;
      /* accent and interaction */
      --accent: #2563eb; --accent-hover: #1d4ed8; --on-accent: #fff; /* 5.2:1 */
      --focus: #93c5fd; --link: #60a5fa; --scroll: #4b5361;
      /* status: the dot/bar colour, plus a background and a foreground for messages */
      --ok: #22c55e;   --ok-bg: #13281b;   --ok-fg: #b8f0c9;   --ok-flash: rgba(34, 197, 94, .18);
      --warn: #f59e0b; --warn-bg: #33270f; --warn-fg: #fcd9a0;
      --err: #ef4444;  --err-bg: #331616;  --err-fg: #ffc9c9;  --err-line: #5b2a2a;
      --att: #a855f7;  --att-bg: #2a2140;  --att-fg: #c4b5fd;
      --info-bg: #1e2430; --idle: #6b7280;
      /* type */
      --font: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      --mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      --fs-xs: 11px; --fs-sm: 12px; --fs-md: 13px; --fs-lg: 14px; --fs-icon: 16px;
      --lh: 1.45; --fw-medium: 500; --fw-bold: 600;
      /* space, radius, control heights */
      --sp-1: 4px; --sp-2: 6px; --sp-3: 8px; --sp-4: 10px; --sp-5: 12px; --sp-6: 16px;
      --r-sm: 6px; --r-md: 8px; --r-lg: 12px; --r-full: 999px;
      --h-sm: 28px; --h-md: 34px; --h-lg: 40px;
      /* elevation and motion: one easing everywhere, entrance only, no bounce, no blur */
      --shadow-1: 0 8px 24px rgba(0, 0, 0, .45); --shadow-2: 0 16px 48px rgba(0, 0, 0, .55);
      --ease: cubic-bezier(0.22, 1, 0.36, 1); --t-fast: .25s; --t: .35s; --t-slow: .8s;
      --panel-w: 420px; --edge: 16px;
      --mark: 20px; /* the brand symbol beside a title */
    }
    * { box-sizing: border-box; }

    /* ---- panel ---- */
    .panel { position: fixed; top: var(--edge); right: var(--edge); z-index: 2147483647; width: var(--panel-w);
      max-width: calc(100vw - 2 * var(--edge)); max-height: calc(100vh - 2 * var(--edge)); display: flex; flex-direction: column;
      background: var(--surface-1); color: var(--text); font: var(--fs-md)/var(--lh) var(--font);
      border: 1px solid var(--line); border-radius: var(--r-lg); box-shadow: var(--shadow-2); overflow: hidden;
      color-scheme: dark; scrollbar-color: var(--scroll) transparent; }
    .head { display: flex; align-items: center; gap: var(--sp-3); padding: var(--sp-3) var(--sp-3) var(--sp-3) var(--sp-5);
      border-bottom: 1px solid var(--line); font-weight: var(--fw-bold); user-select: none; }
    .head .title { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .head .sp { flex: 1; }
    .body { padding: var(--sp-5); overflow: auto; display: flex; flex-direction: column; gap: var(--sp-4); }
    .body.flat { padding: 0; overflow: visible; min-height: 0; }
    .body.flat > * { flex-shrink: 0; }
    .body.flat > .list { flex-shrink: 1; min-height: 96px; } /* the list gives way before the panel scrolls */
    .panel.min .body { display: none; }
    .panel.min { width: auto; max-width: min(var(--panel-w), calc(100vw - 2 * var(--edge))); }
    .panel.min .head { cursor: pointer; }

    /* ---- brand symbol (its geometry is BRAND_MARK) ---- */
    .mark { flex: none; width: var(--mark); height: var(--mark); }
    .mark-tile { fill: var(--accent); }
    .mark-strands { fill: none; stroke: var(--on-accent); }

    /* ---- badge ---- */
    .badge { font-weight: var(--fw-medium); font-size: var(--fs-xs); color: var(--text-muted); background: var(--surface-2);
      padding: 1px var(--sp-3); border-radius: var(--r-full); white-space: nowrap; }
    .badge:empty { display: none; }
    .badge.demo { color: var(--att-fg); background: var(--att-bg); cursor: help; }

    /* ---- buttons: one shape, three sizes (sm, md, lg), variants primary / danger / icon ---- */
    .btn { display: inline-flex; align-items: center; justify-content: center; gap: var(--sp-2);
      height: var(--h-md); padding: 0 var(--sp-5); font: var(--fw-medium) var(--fs-md)/1 var(--font); white-space: nowrap;
      color: var(--text); background: var(--surface-2); border: 1px solid var(--line); border-radius: var(--r-md); cursor: pointer; }
    .btn:hover:not(:disabled) { background: var(--surface-3); }
    .btn.sm { height: var(--h-sm); padding: 0 var(--sp-4); font-size: var(--fs-sm); border-radius: var(--r-sm); }
    .btn.big { width: 100%; height: var(--h-lg); font-size: var(--fs-lg); }
    .btn.primary { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
    .btn.primary:hover:not(:disabled) { background: var(--accent-hover); border-color: var(--accent-hover); }
    .btn.danger { background: var(--err-bg); border-color: var(--err-line); color: var(--err-fg); }
    .btn.danger:hover:not(:disabled) { background: var(--err-line); }
    /* Disabled looks the same in every variant: neutral, quiet, clearly not clickable. */
    .btn:disabled { background: var(--surface-1); border-color: var(--line); color: var(--text-off); cursor: not-allowed; }
    .btn[hidden] { display: none; }
    .iconbtn { display: inline-flex; align-items: center; justify-content: center; width: var(--h-sm); height: var(--h-sm);
      padding: 0; background: none; border: 0; border-radius: var(--r-sm); color: var(--text-muted);
      font: var(--fs-icon)/1 var(--font); cursor: pointer; }
    .iconbtn:hover { background: var(--surface-2); color: var(--text-max); }
    :is(button, input, select, textarea, summary, [tabindex]):focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
    .list :focus-visible { outline-offset: -2px; } /* inside a scroll box: keep the ring visible */

    /* ---- rows: wrap as groups; .end sticks to the right and moves down whole ---- */
    .row { display: flex; gap: var(--sp-2); align-items: center; flex-wrap: wrap; }
    .row > .end { margin-left: auto; }
    .row > span.end { display: flex; gap: var(--sp-2); align-items: center; }
    .row.split > .btn { flex: 1 1 0; min-width: max-content; }

    /* ---- fields: same height as a md button ---- */
    input[type=text], select { height: var(--h-md); }
    input[type=text], textarea, select { font: var(--fs-md)/var(--lh) var(--font); color: var(--text); background: var(--surface-0);
      border: 1px solid var(--line-strong); border-radius: var(--r-md); padding: 0 var(--sp-3); }
    select:disabled { color: var(--text-off); border-color: var(--line); cursor: not-allowed; }
    textarea { width: 100%; min-height: 140px; padding: var(--sp-2) var(--sp-3); resize: vertical; font: var(--fs-sm)/1.4 var(--mono); }
    input[type=text] { flex: 1; min-width: 120px; }
    ::placeholder { color: var(--text-faint); opacity: 1; }
    a { color: var(--link); }

    /* ---- notes (status messages) ---- */
    .note { background: var(--info-bg); border-radius: var(--r-md); padding: var(--sp-3) var(--sp-4); color: var(--text-2); font-size: var(--fs-sm); }
    .note:empty { display: none; }
    .note.ok { background: var(--ok-bg); color: var(--ok-fg); }
    .note.warn { background: var(--warn-bg); color: var(--warn-fg); }
    .note.err { background: var(--err-bg); color: var(--err-fg); }
    .note b { color: var(--text-max); }
    .hint { font-size: var(--fs-xs); color: var(--text-muted); }

    /* ---- progress ---- */
    .bar { height: 6px; background: var(--line); border-radius: var(--r-full); overflow: hidden; }
    .bar > i { display: block; height: 100%; width: 0; background: var(--ok); transition: width var(--t) var(--ease); }
    .bar.warn > i { background: var(--warn); }
    .stats { font-size: var(--fs-sm); color: var(--text-muted); display: flex; gap: var(--sp-4); flex-wrap: wrap; }
    .stats b { color: var(--text); font-weight: var(--fw-bold); }

    /* ---- lists and rows ---- */
    .list { border: 1px solid var(--line); border-radius: var(--r-md); max-height: 300px; overflow: auto; }
    .item { display: flex; gap: var(--sp-3); align-items: center; min-height: var(--h-sm); padding: var(--sp-1) var(--sp-4);
      border-bottom: 1px solid var(--line-soft); font-size: var(--fs-sm); }
    .item:last-child { border-bottom: 0; }
    .item.clickable { cursor: pointer; }
    .item.clickable:hover { background: var(--surface-2); }
    .item.hide { display: none; }
    label.item { user-select: none; }
    .list.dragging label.item { cursor: grabbing; }
    .item input { margin: 0; accent-color: var(--accent); }
    .name { flex: 1 1 0; min-width: 6em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .st { flex: 0 1 auto; min-width: 0; color: var(--text-muted); font-size: var(--fs-xs); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    /* Messages that ask for something (a failure, a captcha) wrap instead of being cut. */
    .item:has(> .dot.fail) > .st, .item:has(> .dot.att) > .st { white-space: normal; text-align: right; line-height: 1.3; }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--idle); flex: none; transition: background-color var(--t) var(--ease); }
    .dot.run { background: var(--warn); animation: pulse 1s infinite; }
    .dot.ok { background: var(--ok); }
    .dot.fail { background: var(--err); }
    .dot.att { background: var(--att); animation: pulse .6s infinite; }

    /* ---- Recent ---- */
    .hist { display: flex; flex-direction: column; gap: var(--sp-2); }
    .hist-head { display: flex; align-items: center; gap: var(--sp-3); font-weight: var(--fw-bold); }
    .hist-head .sp { flex: 1; }
    .hist .item { gap: var(--sp-2); padding: var(--sp-2) var(--sp-4); }
    .hist .stack { flex: 1; min-width: 0; display: flex; flex-direction: column; margin-right: var(--sp-2); }
    .hist .name { flex: none; min-width: 0; font-size: var(--fs-md); } /* stacked over its meta line: keep its own height */
    .hist .meta { color: var(--text-muted); font-size: var(--fs-xs); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    details.recent > summary { cursor: pointer; font-weight: var(--fw-bold); color: var(--text-2); padding: 2px 0; }
    details.recent[open] > summary { margin-bottom: var(--sp-2); }

    /* ---- frames area: opens and closes smoothly instead of making the panel jump ---- */
    .framesbox { display: grid; grid-template-rows: 0fr; opacity: 0; margin-bottom: calc(-1 * var(--sp-4));
      transition: grid-template-rows var(--t) var(--ease), opacity var(--t) var(--ease), margin-bottom var(--t) var(--ease); }
    .framesbox.open { grid-template-rows: 1fr; opacity: 1; margin-bottom: 0; }
    .framesbox > .inner { min-height: 0; overflow: hidden; display: flex; flex-direction: column; gap: var(--sp-2); }
    /* Part frames. A part that needs nothing from you shows its page as a thumbnail: laid
       out at a desktop width and scaled to the box (--s, set from the box width), like
       zooming out. A part that needs you takes the whole row at real size (1:1), so the
       captcha is clicked exactly as the site draws it. Frames wrap: none is ever cut. */
    .frames { display: flex; flex-wrap: wrap; gap: var(--sp-2); padding: 2px 2px var(--sp-1); min-height: 102px; } /* keeps its height while frames come and go; padding keeps the purple outline visible */
    .pf { position: relative; flex: 1 1 120px; height: 96px; border: 1px solid var(--line); border-radius: var(--r-sm); overflow: hidden;
      background: #fff; transition: height var(--t) var(--ease), outline-color var(--t) var(--ease); } /* white: the part page's own background */
    .pf iframe { position: absolute; left: 0; top: 0; border: 0; background: #fff; width: ${VIEW_W}px;
      height: calc(96px / var(--s, .3)); transform: scale(var(--s, .3)); transform-origin: 0 0; }
    .pf.att { flex-basis: 100%; order: -1; height: 300px; outline: 2px solid var(--att); } /* room for a full captcha */
    .pf.att iframe { width: 100%; height: 100%; transform: none; }

    /* ---- pill (the small button on a plain fuckingfast page) ---- */
    .pill { position: fixed; right: var(--edge); bottom: var(--edge); z-index: 2147483647; display: inline-flex; align-items: center;
      gap: var(--sp-3); height: var(--h-lg); padding: 0 var(--sp-6) 0 var(--sp-4); font: var(--fw-bold) var(--fs-md)/1 var(--font);
      background: var(--surface-1); color: var(--text); border: 1px solid var(--line); border-radius: var(--r-lg);
      cursor: pointer; box-shadow: var(--shadow-2); } /* the edge and shadow of the panel and its collapsed bar */
    .pill:hover { background: var(--surface-2); }

    /* ---- motion ---- */
    @keyframes pulse { 50% { opacity: .35; } }
    @keyframes panel-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
    @keyframes note-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
    @keyframes done-flash { from { background: var(--ok-flash); } to { background: transparent; } }
    .panel { animation: panel-in var(--t-slow) var(--ease) both; }
    /* Same entrance as the panel, but no forwards fill: an end state held by the animation
       would override the hover scale below. */
    .pill { animation: panel-in var(--t-slow) var(--ease) backwards; }
    .note.pop { animation: note-in var(--t) var(--ease) both; }
    .item.just-done { animation: done-flash var(--t-slow) var(--ease); }
    details.recent[open] .hist { animation: note-in var(--t) var(--ease) both; }
    .btn, .iconbtn, .pill { transition: transform var(--t-fast) var(--ease), background-color var(--t-fast) var(--ease), color var(--t-fast) var(--ease); }
    .btn:hover:not(:disabled), .pill:hover { transform: scale(1.01); }
    .btn:active:not(:disabled), .pill:active { transform: scale(.99); }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation: none !important; transition: none !important; }
    }
  `;

  /**
   * The paste site has a CSP that blocks inline <style>; a constructed sheet is allowed.
   * @param {ShadowRoot} root
   */
  function applyCss(root) {
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
      root.adoptedStyleSheets = [sheet];
    } catch {
      root.append(createElement('style', {}, CSS));
    }
  }

  // The floating panel: a shadow-DOM host with a title bar (title, badge, collapse, close)
  // and a body the modes fill. window.__digrab points at it, so a second paste of the
  // script shows this panel instead of a new one.
  class Panel {
    /** @type {HTMLDivElement} */
    host;
    /** @type {HTMLDivElement} */
    body;
    /** @type {HTMLSpanElement} */
    badge;
    /** @type {HTMLSpanElement} */
    titleElement;
    /** @type {(() => boolean | void) | null} */
    onclose;
    /** @type {AbortController} */
    life;
    /** @type {AbortSignal} */
    signal;
    /** @type {number} */
    openedAt;
    /** @type {HTMLButtonElement} */
    collapseButton;
    /** @type {HTMLDivElement} */
    element;

    /**
     * Builds the panel and puts it on the page.
     */
    constructor() {
      this.host = createElement('div', { id: 'digrab' });
      this.body = createElement('div', { class: 'body' });
      this.badge = createElement('span', { class: 'badge' });
      this.titleElement = createElement('span', { class: 'title' }, 'Digrab');
      this.onclose = null;
      // Window/document listeners are tied to the panel: closing it removes them all.
      this.life = new AbortController();
      this.signal = this.life.signal;
      this.openedAt = 0;
      this.collapseButton = createElement('button', {
        class: 'iconbtn', title: TEXT.collapse, 'aria-label': TEXT.collapse,
        // The bar's own click handler opens a collapsed panel: this click must never reach it, so the bar
        // can not undo it, whatever the browser reports as the clicked element.
        onclick: (/** @type {MouseEvent} */ event) => {
          event.stopPropagation();
          this.toggle();
        },
      }, COLLAPSE_GLYPH.COLLAPSE);
      this.element = createElement('div', { class: 'panel', role: 'region', 'aria-label': 'Digrab' },
        this.buildHead(), this.body);
      const root = this.host.attachShadow({ mode: 'open' });
      applyCss(root);
      root.append(this.element);
      document.body.append(this.host);
      window.__digrab = this;
    }

    /**
     * Collapsed: one click anywhere on the bar opens it. Open: double-click collapses, unless that double-click is
     * the one whose first click just opened it.
     * @returns {HTMLElement}
     */
    buildHead() {
      const closeButton = createElement('button', {
        class: 'iconbtn', title: TEXT.close, 'aria-label': TEXT.close, onclick: () => this.close(),
      }, '×');
      return createElement('div', {
        class: 'head',
        onclick: (/** @type {MouseEvent} */ event) => {
          if (this.isCollapsed() && !/** @type {Element} */ (event.target).closest('button')) {
            this.expand();
          }
        },
        ondblclick: (/** @type {MouseEvent} */ event) => {
          const onButton = /** @type {Element} */ (event.target).closest('button');
          if (!onButton && Date.now() - this.openedAt > TIMING.REOPEN_DOUBLE_CLICK_GRACE_MS) {
            this.collapse();
          }
        },
      }, createBrandMark(), this.titleElement, this.badge, createElement('span', { class: 'sp' }),
      this.collapseButton, closeButton);
    }

    /**
     * Shows a title in the bar, usually the game name.
     * @param {string} newTitle
     */
    setTitle(newTitle) {
      this.titleElement.textContent = newTitle;
      this.titleElement.title = newTitle;
    }

    /**
     * Collapses the panel to its title bar.
     */
    collapse() {
      this.element.classList.add('min');
      this.showCollapseButton(true);
    }

    /**
     * Whether the panel is collapsed to its title bar.
     * @returns {boolean}
     */
    isCollapsed() {
      return this.element.classList.contains('min');
    }

    /**
     * Shows the button as what its next click does: a minus and "Collapse" while the panel is open, a plus and
     * "Expand" once it is collapsed. The name says it, so there is no aria-expanded.
     * @param {boolean} isCollapsed
     */
    showCollapseButton(isCollapsed) {
      const label = isCollapsed ? TEXT.expand : TEXT.collapse;
      this.collapseButton.textContent = isCollapsed ? COLLAPSE_GLYPH.EXPAND : COLLAPSE_GLYPH.COLLAPSE;
      this.collapseButton.title = label;
      this.collapseButton.setAttribute('aria-label', label);
    }

    /**
     * Opens a collapsed panel.
     */
    expand() {
      if (!this.isCollapsed()) {
        return;
      }
      this.element.classList.remove('min');
      this.showCollapseButton(false);
      this.openedAt = Date.now();
    }

    /**
     * Opens a collapsed panel and collapses an open one.
     */
    toggle() {
      if (this.isCollapsed()) {
        this.expand();
      } else {
        this.collapse();
      }
    }

    /**
     * Closes the panel unless its owner objects, and removes everything it was listening to.
     */
    close() {
      if (this.onclose?.() === false) {
        return;
      }
      this.life.abort();
      this.host.remove();
      delete window.__digrab;
    }

    /**
     * Opens the panel, and puts it back on the page if it was closed.
     */
    show() {
      this.expand();
      if (!this.host.isConnected) {
        document.body.append(this.host);
      }
    }
  }

  /**
   * Puts a new panel on the page.
   * @returns {Panel}
   */
  function createPanel() {
    return new Panel();
  }

  /**
   * Replace the content and style of a message box. No innerHTML anywhere.
   * @param {HTMLElement} element
   * @param {string | undefined} kind
   * @param {...(Child | Child[])} content
   */
  const setNote = (element, kind, ...content) => {
    const changed = element.dataset.kind !== (kind || '');
    element.dataset.kind = kind || '';
    element.setAttribute('role', 'status');
    element.setAttribute('aria-live', changed ? 'polite' : 'off'); // announce new messages, not every countdown tick
    fill(element, ...content);
    if (!changed) {
      return;
    } // same kind (e.g. a countdown tick): update the text, no animation
    element.className = `note ${kind || ''}`;
    void element.offsetWidth; // restart the entrance animation
    element.classList.add('pop');
  };

  // ---------------------------------------------------------------- Recent
  // The list of past runs. The fuckingfast tab saves each run and also sends it to the
  // FitGirl tab that opened it (postMessage), which keeps its own copy, so Recent works
  // on both sites even though each site has its own storage.
  const OPENER_ORIGINS = ['https://fitgirl-repacks.site', 'https://paste.fitgirl-repacks.site'];
  const DL_HOST_RE = /^https:\/\/([\w-]+\.)*fuckingfast\.co\//;
  /**
   * A Recent entry checked and cleaned, or null when it is not a valid one.
   * @param {unknown} entry
   * @returns {RecentEntry | null}
   */
  const cleanEntry = (entry) => {
    const fields = /** @type {Record<string, unknown>} */ (entry);
    if (!entry || typeof entry !== 'object' || !Array.isArray(fields.links)) {
      return null;
    }
    const links = fields.links.filter((link) => typeof link === 'string' && DL_HOST_RE.test(link) && !/\s/.test(link) && clean(link) === link).slice(0, LIMITS.RECENT_LINKS_PER_RUN);
    if (!links.length) {
      return null;
    }
    return {
      id: Number(fields.id) || Date.now(),
      at: Number(fields.at) || Date.now(),
      game: clean(fields.game).slice(0, LIMITS.RECENT_GAME_NAME_LENGTH),
      total: Math.max(links.length, Math.min(Number(fields.total) || 0, LIMITS.RECENT_LINKS_PER_RUN)),
      ok: links.length,
      links,
    };
  };

  /**
   * The Recent list: its entries with Copy and .txt buttons, and Clear. render() draws it again.
   * @param {object} [options]
   * @param {boolean} [options.heading]
   * @returns {{ el: HTMLElement, render: () => void }}
   */
  function recentView({ heading = true } = {}) {
    const element = createElement('div', { class: 'hist' });
    /**
     * Draws the Recent list again from what is stored.
     */
    const render = () => {
      const all = recent.list();
      const clear = createElement('button', { class: 'btn sm', onclick: () => {
        recent.clear();
        render();
      } }, TEXT.clearHistory);
      const rows = all.map((entry) => {
        const copyButton = createElement('button', {
          class: 'btn sm',
          onclick: async () => {
            copyButton.textContent = (await copyText(entry.links.join('\n'))) ? TEXT.copied : TEXT.copyFailed;
            setTimeout(() => {
              copyButton.textContent = TEXT.copyShort;
            }, TIMING.LABEL_RESET_MS);
          },
        }, TEXT.copyShort);
        const saveButton = createElement('button', {
          class: 'btn sm',
          title: TEXT.save, 'aria-label': TEXT.save,
          onclick: () => saveFile(`${safeFileName(entry.game || 'links')}_links.txt`, entry.links.join('\n') + '\n'),
        }, '.txt');
        return createElement('div', { class: 'item' },
          createElement('div', { class: 'stack' },
            createElement('span', { class: 'name', title: entry.game }, entry.game || '—'),
            createElement('span', { class: 'meta' }, `${TEXT.historyItem(entry.ok, entry.total)} · ${fmtDate(entry.at)}`)),
          copyButton, saveButton);
      });
      fill(element,
        heading || all.length ? createElement('div', { class: 'hist-head' }, heading ? TEXT.history : null, createElement('span', { class: 'sp' }), all.length ? clear : null) : null,
        all.length ? createElement('div', { class: 'list' }, rows) : createElement('div', { class: 'hint' }, TEXT.historyEmpty),
        all.length ? createElement('div', { class: 'hint' }, TEXT.historyNote) : null);
    };
    render();
    return { el: element, render };
  }

  /**
   * ================================================ part list (paste or game page) `scope`: where to look for links.
   * `collapsed`: start as a small bar (game pages, where people are just browsing). `title`: game name when the page
   * has one.
   * @param {object} [options]
   * @param {ParentNode} [options.scope]
   * @param {boolean} [options.collapsed]
   * @param {string} [options.title]
   * @returns {Promise<void>}
   */
  async function listMode({ scope = document, collapsed = false, title = '' } = {}) {
    /**
     * The part links found in the page, or in the part of it being read.
     * @returns {string[]}
     */
    const collect = () => {
      const anchors = /** @type {NodeListOf<HTMLAnchorElement>} */ (scope.querySelectorAll('a[href*="fuckingfast.co"]'));
      return parseLinks([...anchors].map((anchor) => anchor.href));
    };
    // A game page is complete at document-idle: no links now means none at all, and no panel.
    if (collapsed && !collect().length) {
      return;
    }
    const panel = createPanel();
    if (collapsed) {
      panel.collapse();
    }
    const note = createElement('div', { class: 'note' }, TEXT.reading);
    panel.body.append(note);

    // PrivateBin decrypts the paste after load, so wait for the links to appear.
    const links = await waitFor(() => {
      const foundLinks = collect();
      return foundLinks.length ? foundLinks : null;
    }, collapsed ? 0 : TIMING.PASTE_DECRYPT_WAIT_MS);
    if (links) {
      new PartList(panel, note, links).show(title);
    } else {
      showNoLinks(panel, note, collapsed);
    }
  }

  /**
   * A collapsed bar on a game page just goes away; an open panel says what happened.
   * @param {Panel} panel
   * @param {HTMLElement} note
   * @param {boolean} collapsed
   */
  function showNoLinks(panel, note, collapsed) {
    if (collapsed) {
      panel.close();
    } else {
      setNote(note, 'warn', TEXT.noLinks);
    }
  }

  // One press-and-drag over the part list. Every row between the one it started on and the one under the pointer is
  // flipped from the state it had when the button went down; a row the drag no longer covers gets that state back.
  class DragSelection {
    /** @type {HTMLElement} */
    list;
    /** @type {ListItem[]} */
    items;
    /** @type {() => void} */
    onChange;
    /** @type {boolean[]} */
    checkedBefore;
    /** @type {number} */
    anchorIndex;
    /** @type {number} */
    coveredIndex;
    /** @type {boolean} */
    hasLeftAnchor;
    /** @type {number} */
    pressY;
    /** @type {number} */
    pointerY;
    /** @type {number} */
    scrollTimer;

    /**
     * Flips the row the drag starts on and starts watching the edges of the list.
     * @param {object} options
     * @param {HTMLElement} options.list The element that holds the rows and scrolls.
     * @param {ListItem[]} options.items
     * @param {number} options.anchorIndex The row the button went down on.
     * @param {number} options.pointerY
     * @param {() => void} options.onChange Called after the checkboxes change.
     */
    constructor({ list, items, anchorIndex, pointerY, onChange }) {
      this.list = list;
      this.items = items;
      this.onChange = onChange;
      this.checkedBefore = items.map((item) => item.box.checked);
      this.anchorIndex = anchorIndex;
      this.coveredIndex = anchorIndex;
      this.hasLeftAnchor = false;
      this.pressY = pointerY;
      this.pointerY = pointerY;
      this.coverUpTo(anchorIndex);
      this.scrollTimer = setInterval(() => this.scrollAtEdge(), TIMING.DRAG_SCROLL_TICK_MS);
    }

    /**
     * Takes the pointer's new height and covers up to the row there.
     * @param {number} pointerY
     */
    moveTo(pointerY) {
      this.pointerY = pointerY;
      this.follow();
    }

    /**
     * Covers up to the row now under the pointer, if it is another one.
     */
    follow() {
      const index = this.rowIndexAtPointer();
      if (index !== this.coveredIndex) {
        this.hasLeftAnchor = true;
        this.coverUpTo(index);
        this.onChange();
      }
    }

    /**
     * Flips the shown rows from the anchor to this one and gives every other row its state from before.
     * @param {number} toIndex
     */
    coverUpTo(toIndex) {
      this.coveredIndex = toIndex;
      const first = Math.min(this.anchorIndex, toIndex);
      const last = Math.max(this.anchorIndex, toIndex);
      for (const [index, item] of this.items.entries()) {
        const isCovered = index >= first && index <= last && !item.row.classList.contains('hide');
        item.box.checked = isCovered ? !this.checkedBefore[index] : this.checkedBefore[index];
      }
    }

    /**
     * The part of the list the window shows, top and bottom.
     * @returns {{ top: number, bottom: number }}
     */
    shownEdges() {
      const bounds = this.list.getBoundingClientRect();
      return { top: Math.max(bounds.top, 0), bottom: Math.min(bounds.bottom, window.innerHeight) };
    }

    /**
     * The shown row at the pointer's height; beyond an edge of the list, the row at that edge.
     * @returns {number}
     */
    rowIndexAtPointer() {
      const { top, bottom } = this.shownEdges();
      const height = Math.min(Math.max(this.pointerY, top), bottom - 1);
      let lastShownIndex = this.anchorIndex;
      for (const [index, item] of this.items.entries()) {
        if (item.row.classList.contains('hide')) {
          continue;
        }
        if (item.row.getBoundingClientRect().bottom > height) {
          return index;
        }
        lastShownIndex = index;
      }
      return lastShownIndex;
    }

    /**
     * Whether the strip inside an edge may scroll towards it: only once the drag has left its row, so a click on a
     * row at the edge stays a click, and only on the side of the press the pointer has moved to, so dragging away
     * from a cut-off row does not scroll back past it.
     * @param {boolean} isUp
     * @returns {boolean}
     */
    canScrollInside(isUp) {
      const isTowardsEdge = isUp ? this.pointerY < this.pressY : this.pointerY > this.pressY;
      return this.hasLeftAnchor && isTowardsEdge;
    }

    /**
     * How far to scroll now: negative up, positive down, 0 away from the edges. Outside the list it always scrolls.
     * @returns {number}
     */
    scrollStep() {
      const { top, bottom } = this.shownEdges();
      const intoTop = top + DRAG_SCROLL.EDGE_PX - this.pointerY;
      const intoBottom = this.pointerY - (bottom - DRAG_SCROLL.EDGE_PX);
      const distance = Math.max(intoTop, intoBottom, 0);
      const isUp = intoTop > intoBottom;
      const isOutside = this.pointerY < top || this.pointerY > bottom;
      if (!isOutside && !this.canScrollInside(isUp)) {
        return 0;
      }
      const step = Math.min(Math.ceil(distance / DRAG_SCROLL.DISTANCE_PER_STEP_PX), DRAG_SCROLL.MAX_STEP_PX);
      return isUp ? -step : step;
    }

    /**
     * Scrolls the list while the pointer is at an edge; the scroll event then covers the rows that came into view.
     */
    scrollAtEdge() {
      const step = this.scrollStep();
      if (step) {
        this.list.scrollTop += step;
      }
    }

    /**
     * Stops watching the edges.
     */
    stop() {
      clearInterval(this.scrollTimer);
    }
  }

  // The list of parts on a FitGirl page or paste: tick the ones to get, then open them on
  // fuckingfast. Recent runs come back from that tab and show up here too.
  class PartList {
    /** @type {Panel} */
    panel;
    /** @type {HTMLElement} */
    note;
    /** @type {string[]} */
    links;
    /** @type {string} */
    prefix;
    /** @type {number} */
    lastIndex;
    /** @type {DragSelection | null} */
    drag;
    /** @type {boolean} */
    swallowClick;
    /** @type {Set<string>} */
    sentNonces;
    /** @type {HTMLButtonElement} */
    getLinksButton;
    /** @type {HTMLInputElement} */
    filter;
    /** @type {HTMLDivElement} */
    list;
    /** @type {HTMLDivElement} */
    help;
    /** @type {{ el: HTMLElement, render: () => void }} */
    recentList;
    /** @type {HTMLDetailsElement} */
    recentBox;
    /** @type {ListItem[]} */
    items;

    /**
     * Prepares the list for the links found: one item per part and the elements around them.
     * @param {Panel} panel
     * @param {HTMLElement} note
     * @param {string[]} links
     */
    constructor(panel, note, links) {
      this.panel = panel;
      this.note = note;
      this.links = links;
      this.prefix = namePrefix(links.map(fileNameOf));
      this.lastIndex = -1; // the row a Shift+click range starts from
      this.drag = null; // set while the mouse button is down on a row
      this.swallowClick = false;
      this.sentNonces = new Set();
      this.getLinksButton = createElement('button', { class: 'btn primary big' });
      this.filter = createElement('input', { type: 'text', placeholder: TEXT.filter, 'aria-label': TEXT.filter });
      this.list = createElement('div', { class: 'list' });
      this.help = createElement('div', { class: 'note' });
      this.recentList = recentView({ heading: false });
      this.recentBox = createElement('details', { class: 'recent' },
        createElement('summary', {}, TEXT.history), this.recentList.el);
      this.items = links.map((link, index) => this.createItem(link, index));
    }

    /**
     * Builds the list on the panel; a title the page gives names the game.
     * @param {string | undefined} title
     */
    show(title) {
      const game = title || gameName(this.prefix);
      if (game) {
        this.panel.setTitle(game);
      }
      this.listenForDrag();
      this.items.forEach((item) => this.list.append(item.row));
      this.filter.addEventListener('input', () => this.applyFilter());
      this.getLinksButton.addEventListener('click', () => this.openOnFuckingfast());
      window.addEventListener('message', (event) => this.onMessage(event), { signal: this.panel.signal });
      setNote(this.note, '', TEXT.found(this.links.length));
      this.panel.body.append(
        createElement('div', { class: 'row' }, this.filter,
          createElement('button', { class: 'btn', onclick: () => this.setAll(true) }, TEXT.all),
          createElement('button', { class: 'btn', onclick: () => this.setAll(false) }, TEXT.none)),
        this.list, this.getLinksButton, this.help,
        createElement('div', { class: 'row' }, createElement('span', { class: 'hint' }, TEXT.shiftTip), this.copyListButton()),
        this.recentBox);
      this.update();
    }

    /**
     * The links of the ticked parts.
     * @returns {string[]}
     */
    checkedLinks() {
      return this.items.filter((item) => item.checked).map((item) => item.link);
    }

    /**
     * Updates the button and the badge for the number of ticked parts.
     */
    update() {
      const checkedCount = this.items.filter((item) => item.checked).length;
      this.getLinksButton.textContent = checkedCount ? TEXT.go(checkedCount) : TEXT.goNone;
      this.getLinksButton.disabled = !checkedCount;
      this.panel.badge.textContent = `${checkedCount}/${this.items.length}`;
    }

    /**
     * Ticks or unticks every part the filter shows.
     * @param {boolean} checked
     */
    setAll(checked) {
      this.items.filter((item) => !item.row.classList.contains('hide')).forEach((item) => {
        item.checked = item.box.checked = checked;
      });
      this.update();
    }

    /**
     * Reads the checkboxes back into the items.
     */
    sync() {
      this.items.forEach((item) => {
        item.checked = item.box.checked;
      });
      this.update();
    }

    /**
     * Hides the parts whose file name does not contain the filter text.
     */
    applyFilter() {
      const query = this.filter.value.trim().toLowerCase();
      this.items.forEach((item) => item.row.classList.toggle('hide', !!query && !item.file.toLowerCase().includes(query)));
    }

    /**
     * Mouse on any part of a row (box or name): click toggles, drag flips every row it covers, Shift+click applies a
     * range. The mouse path sets the state itself and swallows the click that follows, because the click a <label>
     * forwards to its box can lose the Shift key in some browsers. Touch and keyboard keep the native checkbox
     * behaviour.
     * @param {string} link
     * @param {number} index
     * @returns {ListItem}
     */
    createItem(link, index) {
      const file = fileNameOf(link);
      const box = createElement('input', { type: 'checkbox', checked: true });
      const row = createElement('label', { class: 'item clickable', title: file },
        box, createElement('span', { class: 'name' }, shortName(file, this.prefix)));
      const item = { link, file, checked: true, box, row };
      item.row.addEventListener('pointerdown', (event) => this.onRowPointerDown(event, item, index));
      item.row.addEventListener('click', (event) => {
        if (this.swallowClick) {
          event.preventDefault(); // stops the label from toggling the box again
        }
      });
      item.box.addEventListener('click', (event) => {
        if (this.swallowClick) {
          event.preventDefault();
          return;
        }
        this.lastIndex = index; // keyboard (Space) or touch: the box already toggled itself
        this.sync();
      });
      return item;
    }

    /**
     * Mouse down on a row: starts a drag from it, or ticks a range with Shift.
     * @param {PointerEvent} event
     * @param {ListItem} item
     * @param {number} index
     */
    onRowPointerDown(event, item, index) {
      if (event.button !== 0 || event.pointerType === 'touch') {
        return;
      }
      event.preventDefault();
      this.swallowClick = true;
      if (event.shiftKey && this.lastIndex >= 0) {
        this.tickRange(this.lastIndex, index, !item.box.checked);
      } else {
        this.startDrag(index, event.clientY);
      }
      this.lastIndex = index;
      this.sync();
    }

    /**
     * Starts a drag, which flips the row it starts on at once.
     * @param {number} anchorIndex
     * @param {number} pointerY
     */
    startDrag(anchorIndex, pointerY) {
      this.drag?.stop();
      this.drag = new DragSelection({
        list: this.list, items: this.items, anchorIndex, pointerY, onChange: () => this.sync(),
      });
      this.list.classList.add('dragging');
    }

    /**
     * Sets the parts between two rows, leaving hidden ones alone.
     * @param {number} fromIndex
     * @param {number} toIndex
     * @param {boolean} value
     */
    tickRange(fromIndex, toIndex, value) {
      const rangeEnd = Math.max(fromIndex, toIndex);
      for (let rangeIndex = Math.min(fromIndex, toIndex); rangeIndex <= rangeEnd; rangeIndex++) {
        if (!this.items[rangeIndex].row.classList.contains('hide')) {
          this.items[rangeIndex].box.checked = value;
        }
      }
    }

    /**
     * Follows a drag wherever the pointer goes and while the list scrolls under it, and ends it when the button is
     * released, the window loses focus, a context menu opens (it can swallow the release) or the panel closes.
     */
    listenForDrag() {
      const { signal } = this.panel;
      /**
       * Ends the drag.
       */
      const endDrag = () => {
        this.endDrag();
      };
      for (const eventName of ['pointerup', 'pointercancel', 'blur', 'contextmenu']) {
        window.addEventListener(eventName, endDrag, { signal });
      }
      signal.addEventListener('abort', endDrag);
      window.addEventListener('pointermove', (event) => this.onDragMove(event), { signal });
      this.list.addEventListener('scroll', () => this.drag?.follow(), { signal });
    }

    /**
     * The pointer moves during a drag.
     * @param {PointerEvent} event
     */
    onDragMove(event) {
      if (!this.drag || event.pointerType === 'touch') {
        return;
      }
      const isReleased = !(event.buttons & 1); // released outside the window
      const isListHidden = !this.list.getClientRects().length; // collapsed: no row has a place any more
      if (isReleased || isListHidden) {
        this.endDrag();
        return;
      }
      this.drag.moveTo(event.clientY);
    }

    /**
     * Ends a drag; the click that follows it is ignored just this once.
     */
    endDrag() {
      this.drag?.stop();
      this.drag = null;
      this.list.classList.remove('dragging');
      setTimeout(() => {
        this.swallowClick = false;
      }, 0); // the click (if any) fires before this
    }

    /**
     * Opens the ticked parts on fuckingfast in a new tab and says how to go on.
     * @returns {Promise<void>}
     */
    async openOnFuckingfast() {
      if (this.getLinksButton.dataset.busy) {
        return; // a double click opens one tab, not two
      }
      this.getLinksButton.dataset.busy = '1';
      setTimeout(() => {
        delete this.getLinksButton.dataset.busy;
      }, TIMING.LABEL_RESET_MS);
      const selectedLinks = this.checkedLinks();
      const target = new URL(selectedLinks[0]);
      // The nonce lets the new tab ask this page "did you send me?" before it starts on its own.
      const nonce = makeNonce();
      this.sentNonces.add(nonce);
      target.hash = HASH_KEY + encodeURIComponent(JSON.stringify({ links: selectedLinks, nonce }));
      // Console mode: copy the script before opening the tab, since the new tab takes focus.
      const copied = IS_USERSCRIPT ? false : await copyText(SOURCE);
      const tab = window.open(target.href, '_blank');
      this.showOpenedNote({ tab, target, copied, count: selectedLinks.length });
    }

    /**
     * Says what became of the new tab: blocked, opened, or (in the console) the script to paste.
     * @param {object} options
     * @param {Window | null} options.tab
     * @param {URL} options.target
     * @param {boolean} options.copied
     * @param {number} options.count
     */
    showOpenedNote({ tab, target, copied, count }) {
      if (!tab) {
        const openHere = createElement('a', { href: target.href, target: '_blank', rel: 'opener' }, TEXT.openHere);
        setNote(this.help, 'warn', TEXT.popupBlocked, openHere);
      } else if (IS_USERSCRIPT) {
        setNote(this.help, 'ok', TEXT.openedUS(count));
      } else {
        const again = createElement('button', { class: 'btn', onclick: async () => {
          again.textContent = (await copyText(SOURCE)) ? TEXT.copied : TEXT.copyFailed;
        } }, TEXT.copyScript);
        setNote(this.help, copied ? 'ok' : 'warn',
          createElement('b', {}, TEXT.consoleStep), copied ? TEXT.scriptCopied : TEXT.scriptNotCopied, TEXT.allowPasting,
          createElement('div', { class: 'row', style: 'margin-top:6px' }, again));
      }
    }

    /**
     * The button that copies the ticked links.
     * @returns {HTMLElement}
     */
    copyListButton() {
      const copyList = createElement('button', {
        class: 'btn end',
        onclick: async () => {
          const copied = await copyText(this.checkedLinks().join('\n'));
          copyList.textContent = copied ? TEXT.copied : TEXT.copyFailed;
          setTimeout(() => {
            copyList.textContent = TEXT.copyList;
          }, TIMING.LABEL_RESET_MS);
        },
      }, TEXT.copyList);
      return copyList;
    }

    /**
     * Messages from the fuckingfast tab this page opened: its check-in before starting, and the finished run, which
     * goes into Recent here too.
     * @param {MessageEvent} event
     */
    onMessage(event) {
      if (event.origin !== 'https://fuckingfast.co') {
        return;
      }
      if (event.data?.type === 'digrab:hello') {
        if (this.sentNonces.delete(event.data.nonce)) {
          /** @type {Window} */ (event.source).postMessage({ type: 'digrab:go', nonce: event.data.nonce }, event.origin);
        }
        return;
      }
      if (event.data?.type !== 'digrab:run') {
        return;
      }
      const entry = cleanEntry(event.data.entry);
      if (entry) {
        this.showFinishedRun(entry);
      }
    }

    /**
     * Adds a run that came back from the fuckingfast tab to Recent, and says so.
     * @param {RecentEntry} entry
     */
    showFinishedRun(entry) {
      recent.add(entry);
      this.recentList.render();
      this.recentBox.open = true;
      const copyRun = createElement('button', {
        class: 'btn sm',
        onclick: async () => {
          copyRun.textContent = (await copyText(entry.links.join('\n'))) ? TEXT.copied : TEXT.copyFailed;
        },
      }, TEXT.copyLinks(entry.ok));
      setNote(this.help, 'ok', createElement('b', {}, TEXT.runDone(entry.ok, entry.total)), copyRun);
    }
  }

  /**
   * A random hex token for the handshake between the FitGirl tab and the tab it opens.
   * @returns {string}
   */
  function makeNonce() {
    const bytes = crypto.getRandomValues(new Uint8Array(LIMITS.NONCE_BYTES));
    return [...bytes].map((byte) => byte.toString(HEX_RADIX).padStart(TWO_DIGITS, '0')).join('');
  }

  // ============================================================ one part
  // The box around a part page (see .pf in the CSS). Returns the box; `release()` stops
  // sizing it once the part is done.
  const frameSizer = typeof ResizeObserver === 'function' ? new ResizeObserver((entries) => {
    for (const resizeEntry of entries) {
      if (resizeEntry.contentRect.width) {
        /** @type {HTMLElement} */ (resizeEntry.target).style.setProperty('--s', String(resizeEntry.contentRect.width / VIEW_W));
      }
    }
  }) : null;
  /**
   * The box around a part frame: it scales the page into a thumbnail, hides the scrollbars and has a release() that
   * stops watching its size.
   * @param {HTMLIFrameElement} iframe
   * @param {string} [extraClass]
   * @returns {PartFrameBox}
   */
  function partFrame(iframe, extraClass = '') {
    const box = createElement('div', { class: `pf ${extraClass}`.trim() }, iframe);
    frameSizer?.observe(box);
    // No scrollbars drawn over the page (it still scrolls, e.g. to centre a captcha).
    iframe.addEventListener('load', () => {
      try {
        const frameDocument = iframe.contentDocument;
        if (frameDocument) {
          frameDocument.documentElement.style.scrollbarWidth = 'none';
        }
      } catch {
        // Ignored: the part page navigated to another origin (an ad): its scrollbars are not ours to hide.
      }
    });
    return Object.assign(box, { release: () => frameSizer?.unobserve(box) });
  }

  // One try at resolving a part: the part page in a frame, the site's own flow (Turnstile,
  // htmx), and the link read from the answer. Times out, asks for the user when it looks
  // stuck, and always ends with one result.
  class PartAttempt {
    /** @type {URL} */
    page;
    /** @type {OnState} */
    onState;
    /** @type {HTMLIFrameElement} */
    frame;
    /** @type {PartFrameBox} */
    box;
    /** @type {boolean} */
    done;
    /** @type {Document | null} */
    armed;
    /** @type {string} */
    title;
    /** @type {number} */
    clicker;
    /** @type {number} */
    timer;
    /** @type {number} */
    attentionTimer;
    /** @type {boolean} */
    inFlight;
    /** @type {number[]} */
    clickTimers;
    /** @type {Promise<PartResult>} */
    promise;
    /** @type {(result: PartResult) => void} */
    resolvePromise;

    /**
     * Starts the clock and watches the frame; nothing loads until start().
     * @param {string} link
     * @param {OnState} onState
     */
    constructor(link, onState) {
      this.page = new URL(link);
      this.page.hash = '';
      this.onState = onState;
      this.frame = createElement('iframe', { title: fileNameOf(link) });
      this.box = partFrame(this.frame);
      this.done = false;
      this.armed = null; // the part page document the clicks belong to
      this.title = '';
      this.clicker = 0;
      this.timer = 0;
      this.attentionTimer = 0;
      this.inFlight = false;
      this.clickTimers = [];
      this.promise = new Promise((resolvePromise) => {
        this.resolvePromise = resolvePromise;
      });
      this.limit(CFG.timeout);
      this.watch(CFG.attentionAfter);
      this.frame.addEventListener('load', () => this.onPartPageLoad());
    }

    /**
     * Puts the frame in its container and loads the part page.
     * @param {HTMLElement} mount
     */
    start(mount) {
      this.onState(TEXT.opening, PART_STATUS.WORKING);
      this.frame.src = this.page.href;
      mount.append(this.box);
    }

    /**
     * Ends the try as stopped by the user.
     */
    cancel() {
      this.finish({ error: TEXT.stopped, cancelled: true });
    }

    /**
     * The time limit runs while the script is working. While a part waits for you (a captcha) it gets a much longer
     * one, so solving it never races the clock.
     * @param {number} timeoutMs
     */
    limit(timeoutMs) {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.finish({ error: TEXT.timeout, code: 'timeout' }), timeoutMs);
    }

    /**
     * Flags the part as needing the user (a captcha or a check) and gives it the long time limit.
     * @param {string} text
     */
    needsYou(text) {
      if (this.done) {
        return;
      }
      this.box.classList.add('att');
      this.box.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      setTimeout(() => centerCaptcha(this.frame), TIMING.FRAME_GROW_SETTLE_MS);
      this.limit(CFG.attentionTimeout);
      this.onState(text, PART_STATUS.NEEDS_YOU);
    }

    /**
     * Back to normal once a check is solved: the normal time limit, and watching for a stall again.
     */
    working() {
      if (!this.box.classList.contains('att')) {
        return;
      }
      this.box.classList.remove('att');
      this.limit(CFG.timeout);
      this.watch(CFG.attentionAfter); // a second check on the same part gets flagged too
    }

    /**
     * Waiting on the server is not "stuck": check again later instead of asking for a click.
     * @param {number} delayMs
     */
    watch(delayMs) {
      clearTimeout(this.attentionTimer);
      this.attentionTimer = setTimeout(() => {
        if (this.inFlight) {
          this.watch(TIMING.REQUEST_RECHECK_MS);
        } else {
          this.needsYou(TEXT.stuck);
        }
      }, delayMs);
    }

    /**
     * Ends the try with one result: stops the timers and the clicks, removes the frame and resolves.
     * @param {PartResult} result
     */
    finish(result) {
      if (this.done) {
        return;
      }
      this.done = true;
      clearInterval(this.clicker);
      clearTimeout(this.timer);
      clearTimeout(this.attentionTimer);
      this.clickTimers.forEach(clearTimeout);
      try {
        this.frame.src = 'about:blank';
      } catch {
        // Ignored: the frame is already gone or on another origin: nothing left to stop.
      }
      this.box.release();
      this.box.remove();
      this.resolvePromise({ title: this.title, ...result });
    }

    /**
     * Only accept a fuckingfast download URL. The first click on the page opens an ad through window.open; those URLs
     * are ignored and the popup never opens.
     * @param {string | null | undefined} candidate
     * @returns {boolean}
     */
    take(candidate) {
      const url = toDirectLink(candidate, this.page);
      if (!url) {
        return false;
      }
      this.finish({ url });
      return true;
    }

    /**
     * A new page in the frame: tell what it is, then watch it and click its download button.
     */
    onPartPageLoad() {
      if (this.done) {
        return;
      }
      const partDocument = readFrameDocument(this.frame);
      if (!partDocument?.body) {
        this.finish({ error: TEXT.leftSite, code: 'left' });
        return;
      }
      if (partDocument === this.armed) {
        return;
      }
      this.armForNewPage(partDocument);
      if (/Just a moment/i.test(partDocument.title)) {
        this.needsYou(TEXT.cfCheck); // Cloudflare check: yours to solve
        return;
      }
      this.working();
      this.title = clean(partDocument.title);
      if (this.takeOldLayoutLink(partDocument)) {
        return;
      }
      this.installSafetyNet();
      const downloadButton = /** @type {HTMLElement | null} */ (partDocument.querySelector('[hx-post$="/go"], a.link-button'));
      if (!downloadButton) {
        this.finish(classifyPageWithoutButton(partDocument));
        return;
      }
      this.listenToHtmx(partDocument);
      this.scheduleClicks(downloadButton);
    }

    /**
     * Starts over on a page that just loaded: the clicks meant for the old page are void.
     * @param {Document} partDocument
     */
    armForNewPage(partDocument) {
      this.armed = partDocument;
      clearInterval(this.clicker);
      this.clickTimers.splice(0).forEach(clearTimeout); // a new page: the old page's clicks are void
      this.inFlight = false;
    }

    /**
     * Old page layout: the link is right in the HTML.
     * @param {Document} partDocument
     * @returns {boolean}
     */
    takeOldLayoutLink(partDocument) {
      const oldLayoutLink = partDocument.documentElement.innerHTML.match(/window\.open\(["']([^"']+)["']\)/);
      return Boolean(oldLayoutLink && this.take(oldLayoutLink[1]));
    }

    /**
     * Safety net: catch window.open and fetch inside the page.
     */
    installSafetyNet() {
      try {
        const partWindow = this.frame.contentWindow;
        if (!partWindow) {
          return;
        }
        partWindow.open = (url) => {
          this.take(String(url));
          return null;
        };
        const origFetch = partWindow.fetch.bind(partWindow);
        partWindow.fetch = async (...fetchArguments) => {
          const response = await origFetch(...fetchArguments);
          if (!this.take(response.headers.get('HX-Redirect') || response.headers.get('HX-Location'))) {
            response.clone().text().then((body) => this.take(body.match(DL_RE)?.[0])).catch(() => {});
          }
          return response;
        };
      } catch {
        // Ignored: the part page is on another origin: the htmx header path below still applies.
      }
    }

    /**
     * Follows the page's htmx requests: to read the answer, and to know when one is in flight.
     * @param {Document} partDocument
     */
    listenToHtmx(partDocument) {
      partDocument.addEventListener('htmx:beforeRequest', () => {
        this.inFlight = true;
        this.working();
        this.onState(TEXT.requesting, PART_STATUS.WORKING);
      }, true);
      partDocument.addEventListener('htmx:beforeOnLoad', (event) => {
        this.onHtmxResponse(/** @type {CustomEvent<{ xhr: XMLHttpRequest }>} */ (event));
      }, true);
      // Every way a request can end (error, timeout, abort) frees the next click.
      for (const eventName of HTMX_REQUEST_END_EVENTS) {
        partDocument.addEventListener(eventName, () => {
          this.inFlight = false;
        }, true);
      }
    }

    /**
     * Main path: read the htmx response and cancel the redirect.
     * @param {CustomEvent<{ xhr: XMLHttpRequest }>} event
     */
    onHtmxResponse(event) {
      this.inFlight = false;
      const xhr = event.detail.xhr;
      const directLink = xhr.getResponseHeader('HX-Redirect') || xhr.getResponseHeader('HX-Location')
        || (xhr.responseText || '').match(DL_RE)?.[0];
      if (this.take(directLink)) {
        event.preventDefault();
        return;
      }
      if (xhr.status >= HTTP_STATUS.FIRST_ERROR) {
        event.preventDefault();
        this.finish(describeHttpFailure(xhr));
      }
    }

    /**
     * The page says "first click opens ads, second starts the download", so the second click comes right after. After
     * that, click again only if nothing happened.
     * @param {HTMLElement} downloadButton
     */
    scheduleClicks(downloadButton) {
      let clicks = 0;
      /**
       * One click on the download button, unless a request is in flight; gives up after the maximum number of clicks.
       */
      const click = () => {
        if (this.done || this.inFlight) {
          return;
        }
        if (++clicks > CFG.maxClicks) {
          clearInterval(this.clicker);
          return;
        }
        const retryClicks = clicks - LIMITS.CLICKS_BEFORE_RETRY_LABEL;
        const maxRetryClicks = CFG.maxClicks - LIMITS.CLICKS_BEFORE_RETRY_LABEL;
        const label = retryClicks <= 0 ? TEXT.checking : TEXT.retrying(retryClicks, maxRetryClicks);
        this.onState(label, PART_STATUS.WORKING);
        downloadButton.click();
      };
      this.clickTimers.push(setTimeout(click, CFG.firstClick), setTimeout(click, CFG.firstClick + CFG.secondClick));
      this.clicker = setInterval(click, CFG.clickEvery);
    }
  }

  /**
   * Starts a try at a part in a frame and hands back its result and a way to cancel it.
   * @param {string} link
   * @param {object} options
   * @param {HTMLElement} options.mount
   * @param {OnState} options.onState
   * @returns {AttemptHandle}
   */
  function resolvePart(link, { mount, onState }) {
    const attempt = new PartAttempt(link, onState);
    attempt.start(mount);
    return { promise: attempt.promise, cancel: () => attempt.cancel() };
  }

  /**
   * A fuckingfast download URL found in the answer, or null: https only, on fuckingfast.co, and a download host or
   * path (the ad the first click opens is neither).
   * @param {string | null | undefined} candidate
   * @param {URL} base
   * @returns {string | null}
   */
  function toDirectLink(candidate, base) {
    if (!candidate) {
      return null;
    }
    let url;
    try {
      url = new URL(candidate, base);
    } catch {
      return null; // not a URL at all
    }
    if (url.protocol !== 'https:' || !/(^|\.)fuckingfast\.co$/.test(url.hostname)) {
      return null;
    }
    if (!(url.hostname.startsWith('dl.') || url.pathname.startsWith('/dl/'))) {
      return null;
    }
    return url.href;
  }

  /**
   * The document of a same-origin frame, or null once it shows a page from another origin.
   * @param {HTMLIFrameElement} iframe
   * @returns {Document | null}
   */
  function readFrameDocument(iframe) {
    try {
      return iframe.contentDocument;
    } catch {
      return null; // another origin: the caller treats it as a page that left the site
    }
  }

  /**
   * A part page without the download button: rate limited, removed, or something unexpected.
   * @param {Document} partDocument
   * @returns {PartResult}
   */
  function classifyPageWithoutButton(partDocument) {
    const pageText = partDocument.body.innerText.replace(/\s+/g, ' ').trim().slice(0, LIMITS.PAGE_TEXT_SAMPLE_LENGTH);
    const visibleText = `${pageText} ${partDocument.title}`;
    // A rate-limited request returns a short "rate limited" text page with HTTP 429.
    if (/rate.?limit|too many requests/i.test(visibleText)) {
      return { error: TEXT.rateLimited, status: HTTP_STATUS.TOO_MANY_REQUESTS };
    }
    if (/not found|404|deleted|removed/i.test(visibleText)) {
      return { error: TEXT.removed, code: 'removed' };
    }
    return { error: TEXT.noButton, code: 'nobutton' };
  }

  /**
   * The result for a request the server refused: the error to show and how long to pause.
   * @param {XMLHttpRequest} xhr
   * @returns {PartResult}
   */
  function describeHttpFailure(xhr) {
    const errorText = clean((xhr.responseText || '').replace(/<[^>]+>/g, ' ')).slice(0, LIMITS.ERROR_TEXT_LENGTH);
    const detail = errorText ? ` (${errorText})` : '';
    const retryAfterMs = parseRetryAfter(xhr.getResponseHeader('Retry-After'));
    return {
      error: xhr.status === HTTP_STATUS.TOO_MANY_REQUESTS ? TEXT.rateLimited : `HTTP ${xhr.status}${detail}`,
      status: xhr.status,
      retryAfter: retryAfterMs > 0 ? Math.min(retryAfterMs, CFG.retryAfterMax) : 0,
    };
  }

  /**
   * Retry-After is either seconds or an HTTP date. NaN when there is none.
   * @param {string | null} header
   * @returns {number}
   */
  function parseRetryAfter(header) {
    if (!header) {
      return NaN;
    }
    if (/^\d+$/.test(header.trim())) {
      return +header * MS_PER_SECOND;
    }
    return Date.parse(header) - Date.now();
  }

  /**
   * Scroll the part page (only the page inside the frame, never the panel or the host page) so the captcha widget
   * sits in the middle of the frame, whole and visible.
   * @param {HTMLIFrameElement} iframe
   */
  function centerCaptcha(iframe) {
    try {
      const partDocument = iframe.contentDocument;
      const widget = partDocument?.querySelector('#ts, .cf-turnstile, iframe[src*="challenges.cloudflare.com"]');
      const frameWindow = iframe.contentWindow;
      if (!partDocument || !widget || !frameWindow) {
        return;
      }
      const box = widget.getBoundingClientRect();
      const scroller = partDocument.scrollingElement || partDocument.documentElement;
      const widgetHeight = Math.max(box.height, LIMITS.MIN_CAPTCHA_HEIGHT_PX);
      scroller.scrollTop += box.top - Math.max(0, (frameWindow.innerHeight - widgetHeight) / HALVE);
    } catch {
      // Ignored: the frame left the page or changed origin while centring: the captcha stays where it is.
    }
  }

  // ================================================================== demo
  // digrab demo: the real panel with a simulated run (no network, sample links).
  // Open any supported page with #digrab-demo, or paste the script on a page with that hash.
  // Times of the simulated run, in ms from the start of each part.
  const DEMO_TIMING = Object.freeze({
    CHECKING_AT_MS: 250, // the part page shows "checking"
    REQUESTING_AT_MS: 250, // then asks for the link (plus jitter)
    READY_AT_MS: 550, // and gets it (plus jitter)
    JITTER_BASE_MS: 400,
    JITTER_SPREAD_MS: 700, // parts finish at different times, as on the real site
    JITTER_STEP_MS: 337, // a step that spreads consecutive parts across the range
    RATE_LIMITED_AT_MS: 350,
    CAPTCHA_CHECKING_AT_MS: 400,
    CAPTCHA_SHOWN_AT_MS: 1_400,
    CAPTCHA_FALLBACK_PASS_MS: 2_000, // the widget could not load: carry on by itself
    CAPTCHA_GIVE_UP_MS: 12_000, // nobody clicked: carry on so the demo never hangs
    READY_AFTER_PASS_MS: 500,
    RATE_LIMIT_PAUSE_MS: 3_000, // the first rate-limit pause, shorter than in a real run
  });
  const DEMO_RATE_LIMITED_PART = 6; // one rate limit, to show the pause
  const DEMO_CAPTCHA_PART = 3; // one part asks for a check, like a real Turnstile challenge
  const DEMO_LINKS = Array.from({ length: 12 }, (unused, index) => {
    const partNumber = String(index + 1).padStart(TWO_DIGITS, '0');
    return `https://fuckingfast.co/demo${partNumber}aaaaaa#Example_Game_--_fitgirl-repacks.site_--_.part${partNumber}.rar`;
  });

  /**
   * What a part frame shows in the real run: the top of the fuckingfast part page. Built with the DOM and
   * element.style (CSSOM) instead of inline markup, because some hosts' CSP (paste.fitgirl-repacks.site: style-src
   * 'self') drops inline style attributes.
   * @param {HTMLIFrameElement} iframe
   * @param {string} file
   */
  function drawPartPage(iframe, file) {
    const partDocument = iframe.contentDocument;
    if (!partDocument?.body) {
      return;
    }
    /**
     * An element of the imitated part page, with inline style.
     * @param {string} tag
     * @param {string} css
     * @param {string} [text]
     * @returns {HTMLElement}
     */
    const styledElement = (tag, css, text) => {
      const element = partDocument.createElement(tag);
      element.style.cssText = css;
      if (text) {
        element.textContent = text;
      }
      return element;
    };
    /**
     * A centered paragraph of the imitated page.
     * @param {string} css
     * @param {...(Node | string)} children
     * @returns {HTMLElement}
     */
    const paragraph = (css, ...children) => {
      const paragraphElement = styledElement('p', `text-align:center;${css}`);
      paragraphElement.append(...children);
      return paragraphElement;
    };
    /**
     * A link of the imitated page.
     * @param {string} text
     * @param {string} [css]
     * @returns {HTMLElement}
     */
    const link = (text, css = '') => styledElement('a', `color:#00e;text-decoration:underline;${css}`, text);
    partDocument.body.style.cssText = 'margin:8px;padding:6px;font-family:sans-serif;font-size:16px;color:#000;background:#fff';
    const nav = paragraph('margin:0 0 16px');
    ['Index', 'Speed', 'Help', 'Privacy', 'Terms', 'Contact', 'Login'].forEach((label, index) => {
      if (index) {
        nav.append(' | ');
      }
      nav.append(link(label));
    });
    const slot = styledElement('div', 'display:flex;justify-content:center;margin:0 0 16px');
    slot.id = 'ts';
    fill(partDocument.body,
      styledElement('div', '', ''),
      nav, slot,
      paragraph('font-size:20px;margin:0 0 16px;word-break:break-all', file),
      paragraph('margin:0', link('DOWNLOAD', 'font-size:36px')));
    /** @type {HTMLElement} */ (partDocument.body.firstChild).append(
      paragraph('font-size:30px;line-height:36px;font-weight:700;margin:4px 0 0', 'FUCKINGFAST'),
      paragraph('margin:0 0 16px', 'Fucking fast file hosting service'));
  }

  // The captcha moment uses the real Cloudflare Turnstile widget, inside the part page like
  // on the real site, with Cloudflare's official test sitekey that always asks for an
  // interaction (developers.cloudflare.com/turnstile/troubleshooting/testing). If it cannot
  // load (blocked, offline, CSP), the demo carries on without it.
  const TS_TEST_SITEKEY = '3x00000000000000000000FF';
  const TS_API = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  /**
   * Draws Cloudflare's test widget in the imitated page and resolves to whether it could load.
   * @param {HTMLIFrameElement} iframe
   * @param {() => void} onPass
   * @returns {Promise<boolean>}
   */
  function renderTurnstileIn(iframe, onPass) {
    return new Promise((resolve) => {
      const partDocument = iframe.contentDocument;
      const slot = partDocument?.getElementById('ts');
      if (!partDocument || !slot) {
        return resolve(false);
      }
      setTimeout(() => resolve(false), TIMING.TURNSTILE_LOAD_TIMEOUT_MS);
      /**
       * Renders the widget once Cloudflare's script is there.
       */
      const renderWidget = () => {
        try {
          iframe.contentWindow?.turnstile?.render(slot, { sitekey: TS_TEST_SITEKEY, theme: 'light', size: 'compact', callback: onPass, 'error-callback': onPass });
          CAPTCHA_CENTER_DELAYS_MS.forEach((delayMs) => setTimeout(() => centerCaptcha(iframe), delayMs));
          resolve(true);
        } catch {
          resolve(false);
        }
      };
      if (iframe.contentWindow?.turnstile?.render) {
        return renderWidget();
      }
      const tag = partDocument.createElement('script');
      tag.src = TS_API;
      tag.onload = () => (iframe.contentWindow?.turnstile?.render ? renderWidget() : resolve(false));
      tag.onerror = () => resolve(false);
      partDocument.head.append(tag);
    });
  }

  /**
   * A simulated try at a part: the same frame and callbacks, with a scripted outcome.
   * @param {string} link
   * @param {object} options
   * @param {HTMLElement} options.mount
   * @param {OnState} options.onState
   * @param {number} seq
   * @returns {AttemptHandle}
   */
  function demoPart(link, { mount, onState }, seq) {
    const id = new URL(link).pathname.slice(1);
    /** @type {number[]} */
    const timers = [];
    let done = false;
    /** @type {(result: PartResult) => void} */
    let resolveP;
    const promise = new Promise((resolvePromise) => {
      resolveP = resolvePromise;
    });
    const page = createElement('iframe', { title: fileNameOf(link), srcdoc: '<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>' });
    page.addEventListener('load', () => drawPartPage(page, fileNameOf(link)), { once: true });
    const frame = partFrame(page, 'demo-frame');
    mount.append(frame);
    /**
     * Runs an action later, unless the part already ended.
     * @param {number} delayMs
     * @param {() => void} action
     */
    const schedule = (delayMs, action) => {
      timers.push(setTimeout(() => {
        if (!done) {
          action();
        }
      }, delayMs));
    };
    /**
     * Ends the simulated try with one result.
     * @param {PartResult} result
     */
    const finish = (result) => {
      if (done) {
        return;
      }
      done = true;
      timers.forEach(clearTimeout);
      frame.release();
      frame.remove();
      resolveP(result);
    };
    /**
     * Ends the simulated try with a sample link.
     */
    const ready = () => {
      finish({ url: `https://dl.fuckingfast.co/dl/${id}-sample` });
    };
    const simulation = { schedule, finish, ready, frame, page, onState };
    onState(TEXT.opening, PART_STATUS.WORKING);
    if (seq === DEMO_RATE_LIMITED_PART) {
      simulateRateLimitedPart(simulation);
    } else if (seq === DEMO_CAPTCHA_PART) {
      simulateCaptchaPart(simulation);
    } else {
      simulateNormalPart(simulation, seq);
    }
    return { promise, cancel: () => finish({ error: TEXT.stopped, cancelled: true }) };
  }

  /**
   * A part the simulated site rate limits, to show the pause.
   * @param {object} options
   * @param {(delayMs: number, action: () => void) => void} options.schedule
   * @param {(result: PartResult) => void} options.finish
   */
  function simulateRateLimitedPart({ schedule, finish }) {
    const rateLimited = { error: TEXT.rateLimited, status: HTTP_STATUS.TOO_MANY_REQUESTS };
    schedule(DEMO_TIMING.RATE_LIMITED_AT_MS, () => finish(rateLimited));
  }

  /**
   * One part asks for a check, like a real Turnstile challenge: the real widget with the test sitekey, or a pass
   * after a while when it cannot load (or nobody clicks).
   * @param {object} options
   * @param {(delayMs: number, action: () => void) => void} options.schedule
   * @param {() => void} options.ready
   * @param {HTMLElement} options.frame
   * @param {HTMLIFrameElement} options.page
   * @param {OnState} options.onState
   */
  function simulateCaptchaPart({ schedule, ready, frame, page, onState }) {
    let passed = false;
    /**
     * The captcha was passed (or the demo gave up waiting): go on to the link.
     */
    const pass = () => {
      if (passed) {
        return;
      }
      passed = true;
      frame.classList.remove('att');
      onState(TEXT.requesting, PART_STATUS.WORKING);
      schedule(DEMO_TIMING.READY_AFTER_PASS_MS, ready);
    };
    schedule(DEMO_TIMING.CAPTCHA_CHECKING_AT_MS, () => onState(TEXT.checking, PART_STATUS.WORKING));
    schedule(DEMO_TIMING.CAPTCHA_SHOWN_AT_MS, () => {
      frame.classList.add('att');
      onState(TEXT.stuck, PART_STATUS.NEEDS_YOU);
      renderTurnstileIn(page, pass).then((shown) => {
        if (!shown) {
          schedule(DEMO_TIMING.CAPTCHA_FALLBACK_PASS_MS, pass);
        }
      });
    });
    schedule(DEMO_TIMING.CAPTCHA_GIVE_UP_MS, pass);
  }

  /**
   * A part that resolves after a short, slightly different wait.
   * @param {object} options
   * @param {(delayMs: number, action: () => void) => void} options.schedule
   * @param {() => void} options.ready
   * @param {OnState} options.onState
   * @param {number} seq
   */
  function simulateNormalPart({ schedule, ready, onState }, seq) {
    const jitter = DEMO_TIMING.JITTER_BASE_MS + ((seq * DEMO_TIMING.JITTER_STEP_MS) % DEMO_TIMING.JITTER_SPREAD_MS);
    schedule(DEMO_TIMING.CHECKING_AT_MS, () => onState(TEXT.checking, PART_STATUS.WORKING));
    schedule(DEMO_TIMING.REQUESTING_AT_MS + jitter, () => onState(TEXT.requesting, PART_STATUS.WORKING));
    schedule(DEMO_TIMING.READY_AT_MS + jitter, ready);
  }

  /**
   * ========================================================= fuckingfast.co `autostart`: start at once (a list the
   * FitGirl tab confirmed, or the demo). Otherwise the list waits for a click on Start, so a link from anywhere
   * cannot start a run by itself.
   * @param {string[]} [initialLinks]
   * @param {FuckingfastRunOptions} [options]
   */
  function ffMode(initialLinks = [], options = {}) {
    new FuckingfastRun(options).open(initialLinks);
  }

  /**
   * Plain list of links; failures go at the end as "#" comments that name the file only. No link in them, not even
   * one hidden in a file name: some download managers pick up links from comment lines too.
   * @param {string} text
   * @returns {string}
   */
  function withoutLinks(text) {
    return clean(text).replace(/\b[a-z][\w+.-]*:\/\//gi, '').replace(/\b(?:[\w-]+\.)+(?:co|com|net|org|to|io|site)\/\S*/gi, '…');
  }

  // The fuckingfast tab: the parts of a list resolved a few at a time, the rate-limit pause,
  // retries, and what to do with the links. Without a list it shows an input box and Recent.
  class FuckingfastRun {
    /** @type {boolean} */
    demo;
    /** @type {boolean} */
    autostart;
    /** @type {Promise<boolean> | null} */
    waitConfirm;
    /** @type {number} */
    capped;
    /** @type {Panel} */
    panel;
    /** @type {RunState} */
    state;
    /** @type {string} */
    baseTitle;
    /** @type {number} */
    cooldownTimer;
    /** @type {HTMLDivElement} */
    note;
    /** @type {HTMLElement} */
    bar;
    /** @type {HTMLDivElement} */
    progress;
    /** @type {HTMLDivElement} */
    stats;
    /** @type {HTMLDivElement} */
    frames;
    /** @type {HTMLDivElement} */
    framesBox;
    /** @type {HTMLDivElement} */
    list;
    /** @type {HTMLSelectElement} */
    concurrencySelect;
    /** @type {HTMLButtonElement} */
    startButton;
    /** @type {HTMLButtonElement} */
    retryButton;
    /** @type {HTMLButtonElement} */
    copyButton;
    /** @type {HTMLButtonElement} */
    saveButton;
    /** @type {HTMLDivElement} */
    runView;
    /** @type {HTMLTextAreaElement} */
    linksInput;
    /** @type {HTMLDivElement} */
    inputView;

    /**
     * Builds the panel and the views of a run; open() shows them.
     * @param {object} options
     * @param {boolean} [options.demo]
     * @param {boolean} [options.autostart]
     * @param {Promise<boolean> | null} [options.waitConfirm]
     * @param {number} [options.capped]
     */
    constructor({ demo = false, autostart = false, waitConfirm = null, capped = 0 }) {
      this.demo = demo;
      this.autostart = autostart;
      this.waitConfirm = waitConfirm;
      this.capped = capped;
      this.panel = createPanel();
      this.state = {
        parts: [], phase: RUN_PHASE.IDLE, isPanelClosed: false, active: new Set(), times: [], conc: CFG.concurrency,
        prefix: '', game: '', cooldownUntil: 0, backoff: 0, badPages: 0, siteChanged: false,
      };
      this.baseTitle = document.title;
      this.cooldownTimer = 0;
      this.buildRunView();
      this.buildInputView();
      this.listenToPage();
    }

    /**
     * Whether parts are being resolved, including while Pause is cancelling them.
     * @returns {boolean}
     */
    isRunning() {
      return this.state.phase === RUN_PHASE.RUNNING || this.state.phase === RUN_PHASE.STOPPING;
    }

    /**
     * Whether Pause was pressed and the run has not been started again.
     * @returns {boolean}
     */
    isStopRequested() {
      return this.state.phase === RUN_PHASE.STOPPING || this.state.phase === RUN_PHASE.STOPPED;
    }

    /**
     * Builds the view of a run: note, progress, counts, frames, list and controls.
     */
    buildRunView() {
      this.note = createElement('div', { class: 'note' });
      this.bar = createElement('i');
      this.progress = createElement('div', {
        class: 'bar', role: 'progressbar', 'aria-label': 'Digrab', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0',
      }, this.bar);
      this.stats = createElement('div', { class: 'stats' });
      this.frames = createElement('div', { class: 'frames' });
      this.framesBox = createElement('div', { class: 'framesbox' },
        createElement('div', { class: 'inner' }, createElement('div', { class: 'hint' }, TEXT.framesHint), this.frames));
      this.showFrames(false);
      this.list = createElement('div', { class: 'list' });
      this.buildControls();
      // Two fixed rows: controls, then what to do with the links. The selector is always
      // there, so it anchors the left; Start/Pause/Resume and Retry come and go beside it.
      // Nothing jumps between states, and each row fits the longest Portuguese labels.
      this.runView = createElement('div', { class: 'body flat' },
        this.note, this.progress, this.stats, this.framesBox, this.list,
        createElement('div', { class: 'row' }, this.concurrencySelect, this.startButton, this.retryButton),
        createElement('div', { class: 'row split' }, this.copyButton, this.saveButton));
    }

    /**
     * Builds the parts-at-a-time selector and the Start, Retry, Copy and Save buttons.
     */
    buildControls() {
      this.concurrencySelect = createElement('select', {
        title: TEXT.perTimeTitle, 'aria-label': TEXT.perTimeTitle,
        onchange: () => {
          this.state.conc = +this.concurrencySelect.value;
        },
      }, CONCURRENCY_CHOICES.map((count) => createElement('option', { value: count, selected: count === CFG.concurrency }, TEXT.perTime(count))));
      this.startButton = createElement('button', {
        class: 'btn primary', onclick: () => (this.isRunning() ? this.stop() : this.start()),
      }, TEXT.start);
      this.retryButton = createElement('button', { class: 'btn', hidden: true, onclick: () => this.start(true) });
      this.copyButton = createElement('button', {
        class: 'btn', disabled: true,
        onclick: async () => {
          this.copyButton.textContent = (await copyText(this.resolvedLinks().join('\n'))) ? TEXT.copied : TEXT.copyFailed;
          // Back to the current count, which may have grown meanwhile.
          setTimeout(() => this.refresh(), TIMING.LABEL_RESET_MS);
        },
      });
      this.saveButton = createElement('button', {
        class: 'btn', disabled: true, onclick: () => saveFile(this.fileBase() + '.txt', this.exportText()),
      }, TEXT.save);
    }

    /**
     * Input view, used when no list came from the paste page.
     */
    buildInputView() {
      this.linksInput = createElement('textarea', { placeholder: 'https://fuckingfast.co/…', 'aria-label': TEXT.inputHelp });
      const linkCountHint = createElement('span', { class: 'hint' }, TEXT.linksCount(0));
      const loadButton = createElement('button', {
        class: 'btn primary end', disabled: true,
        onclick: () => {
          this.setLinks(parseLinks(this.linksInput.value).slice(0, MAX_PARTS));
          this.start();
        },
      }, TEXT.begin);
      this.linksInput.addEventListener('input', () => {
        const linkCount = parseLinks(this.linksInput.value).length;
        linkCountHint.textContent = TEXT.linksCount(linkCount);
        loadButton.disabled = !linkCount;
      });
      this.inputView = createElement('div', { class: 'body flat' },
        createElement('div', { class: 'note' }, TEXT.inputHelp), this.linksInput,
        createElement('div', { class: 'row' }, linkCountHint, loadButton),
        recentView().el);
    }

    /**
     * Warns before leaving the page during a run, and reacts to the panel closing and the tab being hidden.
     */
    listenToPage() {
      window.addEventListener('beforeunload', (event) => {
        if (this.isRunning()) {
          event.preventDefault();
          event.returnValue = '';
        }
      }, { signal: this.panel.signal });
      this.panel.onclose = () => this.onPanelClose();
      document.addEventListener('visibilitychange', () => this.runningNote(), { signal: this.panel.signal });
    }

    /**
     * Asks before closing during a run, and stops the run and the pause timer when the panel closes.
     * @returns {boolean}
     */
    onPanelClose() {
      if (this.isRunning() && !confirm(TEXT.confirmClose)) {
        return false;
      }
      if (this.isRunning()) {
        this.stop();
      }
      this.state.isPanelClosed = true;
      clearInterval(this.cooldownTimer);
      document.title = this.baseTitle;
      return true;
    }

    /**
     * Shows the run for a list of links (starting it when allowed), or the input box when there is none.
     * @param {string[]} initialLinks
     */
    open(initialLinks) {
      if (!initialLinks.length) {
        this.panel.body.append(this.inputView);
        return;
      }
      this.setLinks(initialLinks);
      if (this.demo) {
        this.panel.badge.after(createElement('span', { class: 'badge demo', title: TEXT.demoNote }, TEXT.demoBadge));
      }
      if (this.autostart) {
        this.start();
        return;
      }
      setNote(this.note, '', TEXT.fromLink(initialLinks.length), this.capped ? TEXT.capped(this.capped) : null);
      // The FitGirl tab that opened this one can still confirm the list; then it starts.
      this.waitConfirm?.then((confirmed) => {
        const untouched = this.state.parts.every((part) => part.status === PART_STATUS.QUEUED);
        if (confirmed && !this.isRunning() && !this.state.isPanelClosed && untouched) {
          this.start();
        }
      });
    }

    /**
     * Opens or closes the area that shows the part frames.
     * @param {boolean} open
     */
    showFrames(open) {
      this.framesBox.classList.toggle('open', open);
      this.framesBox.inert = !open;
      this.framesBox.setAttribute('aria-hidden', String(!open));
    }

    /**
     * The direct links resolved so far.
     * @returns {string[]}
     */
    resolvedLinks() {
      return this.state.parts.flatMap((part) => (part.url ? [part.url] : []));
    }

    /**
     * The base name of the saved .txt: the game name, or the start the file names share.
     * @returns {string}
     */
    fileBase() {
      const fromParts = (this.state.parts[0]?.file || 'links').replace(/[._-]*part\d+\.rar$/i, '');
      return safeFileName(this.state.game || fromParts) + '_links';
    }

    /**
     * The text of the .txt: the links, then one comment line for each part that failed.
     * @returns {string}
     */
    exportText() {
      const failures = this.state.parts.filter((part) => !part.url)
        .map((part) => `# ${TEXT.failedLine}: ${withoutLinks(part.file)}: ${withoutLinks(part.error || TEXT.notProcessed)}`);
      const failureBlock = failures.length ? '\n\n' + failures.join('\n') : '';
      return this.resolvedLinks().join('\n') + failureBlock + '\n';
    }

    /**
     * A part's status changes only here, so its row always shows it.
     * @param {Part} part
     * @param {PartStatusValue} status
     * @param {string} text
     */
    setPartStatus(part, status, text) {
      part.status = status;
      renderPartRow(part, text);
      if (status === PART_STATUS.NEEDS_YOU) {
        this.panel.expand(); // a captcha needs you: a collapsed panel opens by itself
      }
    }

    /**
     * Makes a part of each link and shows the run view.
     * @param {string[]} links
     */
    setLinks(links) {
      this.state.runId = Date.now();
      this.state.prefix = namePrefix(links.map(fileNameOf));
      this.state.game = gameName(this.state.prefix);
      if (this.state.game) {
        this.panel.setTitle(this.state.game);
      }
      this.state.parts = links.map((link) => this.createPart(link));
      fill(this.list, this.state.parts.map((part) => part.row));
      this.inputView.remove();
      this.panel.body.append(this.runView);
      this.refresh();
    }

    /**
     * A resolved row copies its link on click (or Enter/Space).
     * @param {string} link
     * @returns {Part}
     */
    createPart(link) {
      const file = fileNameOf(link);
      const dot = createElement('span', { class: 'dot' });
      const nameElement = createElement('span', { class: 'name', title: file }, shortName(file, this.state.prefix));
      const statusElement = createElement('span', { class: 'st' }, TEXT.queued);
      const row = createElement('div', {
        class: 'item',
        onclick: async () => {
          if (part.url) {
            const copied = await copyText(part.url);
            this.setPartStatus(part, PART_STATUS.RESOLVED, copied ? TEXT.linkCopied : TEXT.copyFailed);
          }
        },
        onkeydown: (/** @type {KeyboardEvent} */ event) => {
          if (part.url && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            row.click();
          }
        },
      }, dot, nameElement, statusElement);
      /** @type {Part} */
      const part = {
        link, file, status: PART_STATUS.QUEUED, url: null, error: null, dot, nameElement, statusElement, row,
      };
      return part;
    }

    /**
     * Draws again everything that depends on how far the parts have got.
     */
    refresh() {
      const counts = this.countParts();
      this.renderProgress(counts);
      this.renderStats(counts);
      this.renderTabTitle(counts);
      this.renderControls(counts);
    }

    /**
     * How many parts are resolved, failed and still to go.
     * @returns {PartCounts}
     */
    countParts() {
      const total = this.state.parts.length;
      const resolved = this.state.parts.filter((part) => part.status === PART_STATUS.RESOLVED).length;
      const failed = this.state.parts.filter((part) => part.status === PART_STATUS.FAILED).length;
      return { total, resolved, failed, left: total - resolved - failed };
    }

    /**
     * Draws the progress bar.
     * @param {object} options
     * @param {number} options.total
     * @param {number} options.resolved
     * @param {number} options.failed
     * @param {number} options.left
     */
    renderProgress({ total, resolved, failed, left }) {
      const percentDone = total ? Math.round(((resolved + failed) / total) * PERCENT) : 0;
      this.bar.style.width = `${percentDone}%`;
      this.progress.setAttribute('aria-valuenow', String(percentDone));
      this.progress.classList.toggle('warn', !!failed && !left); // finished with failures
    }

    /**
     * Average time per part so far, and the time left: parts go in waves of state.conc, so 1 part left still takes a
     * whole part's time, plus any pause still running.
     * @param {number} left
     * @returns {{ average: number, timeLeft: number }}
     */
    estimateTimeLeft(left) {
      const totalTime = this.state.times.reduce((sum, time) => sum + time, 0);
      const average = this.state.times.length ? totalTime / this.state.times.length : 0;
      const pauseLeft = Math.max(0, this.state.cooldownUntil - Date.now());
      return { average, timeLeft: Math.ceil(left / Math.max(1, this.state.conc)) * average + pauseLeft };
    }

    /**
     * Draws the counts and the time left.
     * @param {object} options
     * @param {number} options.total
     * @param {number} options.resolved
     * @param {number} options.failed
     * @param {number} options.left
     */
    renderStats({ total, resolved, failed, left }) {
      const { average, timeLeft } = this.estimateTimeLeft(left);
      const showTimeLeft = this.isRunning() && average && left;
      fill(this.stats, [
        createElement('span', {}, createElement('b', {}, resolved), ` ${TEXT.statOk}`),
        createElement('span', {}, createElement('b', {}, failed), ` ${TEXT.statFail}`),
        createElement('span', {}, createElement('b', {}, left), ` ${TEXT.statLeft}`),
        showTimeLeft ? createElement('span', {}, '~', createElement('b', {}, fmtTime(timeLeft)), ` ${TEXT.statEta}`) : null,
      ]);
      this.panel.badge.textContent = `${resolved}/${total}`;
    }

    /**
     * Puts the progress in the tab title.
     * @param {object} options
     * @param {number} options.total
     * @param {number} options.resolved
     * @param {number} options.failed
     */
    renderTabTitle({ total, resolved, failed }) {
      if (this.state.isPanelClosed) {
        return;
      }
      const count = `${resolved}/${total}`;
      if (this.isRunning()) {
        document.title = `(${count}) Digrab`;
      } else if (resolved || failed) {
        document.title = `${failed ? '!' : '✓'} ${count} Digrab`;
      } else {
        document.title = this.baseTitle;
      }
    }

    /**
     * Sets the buttons for the current phase and counts.
     * @param {object} options
     * @param {number} options.resolved
     * @param {number} options.failed
     * @param {number} options.left
     */
    renderControls({ resolved, failed, left }) {
      this.startButton.textContent = this.startButtonLabel(left);
      this.startButton.disabled = this.state.phase === RUN_PHASE.STOPPING; // parts are being cancelled
      this.startButton.className = `btn ${this.isRunning() ? 'danger' : 'primary'}`;
      this.startButton.hidden = !this.isRunning() && left === 0;
      this.retryButton.hidden = this.isRunning() || !failed;
      this.retryButton.textContent = TEXT.retryFails(failed);
      this.copyButton.disabled = this.saveButton.disabled = !resolved;
      this.copyButton.textContent = TEXT.copyLinks(resolved);
      this.concurrencySelect.disabled = this.isRunning();
    }

    /**
     * Pause while running; after a pause (the note says "Resume") or with parts left, Resume.
     * @param {number} left
     * @returns {string}
     */
    startButtonLabel(left) {
      if (this.isRunning()) {
        return TEXT.stop;
      }
      return this.state.phase !== RUN_PHASE.IDLE && left > 0 ? TEXT.resume : TEXT.start;
    }

    /**
     * One place decides the running message, so the pause, a hidden tab and the normal message never overwrite each
     * other.
     */
    runningNote() {
      if (!this.isRunning() || this.isStopRequested()) {
        return;
      }
      const left = Math.ceil((this.state.cooldownUntil - Date.now()) / MS_PER_SECOND);
      if (left > 0) {
        setNote(this.note, 'warn', TEXT.cooldown(left, this.state.conc));
      } else if (document.hidden) {
        setNote(this.note, 'warn', TEXT.background);
      } else {
        setNote(this.note, '', TEXT.working);
      }
    }

    /**
     * Rate limit: when FuckingFast answers HTTP 429, every worker pauses until the cooldown ends, the pause doubles
     * while it keeps happening (or follows Retry-After), and the number of parts at a time is halved. A rate-limited
     * part goes back to the queue instead of failing (until it has been limited CFG.rateRetries times). The pause
     * survives Pause/Resume: resuming never cuts it short.
     */
    cooldownTicker() {
      clearInterval(this.cooldownTimer);
      /**
       * One tick of the pause countdown.
       */
      const tick = () => {
        if (Date.now() >= this.state.cooldownUntil || this.isStopRequested() || !this.isRunning()) {
          clearInterval(this.cooldownTimer);
        }
        this.runningNote();
        this.refresh(); // the time left includes the pause
      };
      tick();
      this.cooldownTimer = setInterval(tick, TIMING.COOLDOWN_TICK_MS);
    }

    /**
     * Starts the rate-limit pause unless one is already running: it doubles while limits keep coming, follows Retry-
     * After, and halves the parts at a time.
     * @param {number} [retryAfter]
     */
    coolDown(retryAfter = 0) {
      const now = Date.now();
      if (now < this.state.cooldownUntil) {
        return; // another part already started this cooldown
      }
      this.state.backoff = Math.min(this.state.backoff ? this.state.backoff * DOUBLE : CFG.backoff429, CFG.backoffMax);
      this.state.cooldownUntil = now + Math.max(this.state.backoff, retryAfter);
      if (!this.state.active.size) {
        this.showFrames(false); // nothing will run during the pause
      }
      if (this.state.conc > 1) {
        this.state.conc = Math.max(1, Math.floor(this.state.conc / HALVE));
        this.concurrencySelect.value = String(this.state.conc);
      }
      this.cooldownTicker();
    }

    /**
     * Waits for the cooldown and for a free slot (state.conc can drop while running).
     * @param {Part} part
     * @returns {Promise<boolean>}
     */
    async waitTurn(part) {
      while (!this.isStopRequested()) {
        const wait = this.state.cooldownUntil - Date.now();
        if (wait > 0) {
          this.setPartStatus(part, PART_STATUS.QUEUED, TEXT.wait429(Math.ceil(wait / MS_PER_SECOND)));
          await sleep(Math.min(wait, TIMING.COOLDOWN_TICK_MS));
        } else if (this.state.active.size >= this.state.conc) {
          await sleep(TIMING.COOLDOWN_POLL_MS);
        } else {
          return true;
        }
      }
      return false;
    }

    /**
     * One try at a part, in a frame (or simulated in the demo).
     * @param {Part} part
     * @param {number} attempt
     * @returns {Promise<PartResult>}
     */
    async runAttempt(part, attempt) {
      /**
       * Shows what the part is doing on its row.
       * @param {string} text
       * @param {PartStatusValue} status
       */
      const onState = (text, status) => {
        this.setPartStatus(part, status, text);
      };
      const demoSequence = this.state.parts.indexOf(part) + attempt * LIMITS.SEQUENCE_PER_ATTEMPT;
      const attemptHandle = this.demo ? demoPart(part.link, { mount: this.frames, onState }, demoSequence)
        : resolvePart(part.link, { mount: this.frames, onState });
      this.state.active.add(attemptHandle);
      this.showFrames(true);
      const result = await attemptHandle.promise;
      this.state.active.delete(attemptHandle);
      this.closeFramesWhenIdle();
      return result;
    }

    /**
     * Close a moment later, so the next part starting right away doesn't make it blink.
     */
    closeFramesWhenIdle() {
      if (this.state.active.size) {
        return;
      }
      if (Date.now() < this.state.cooldownUntil) {
        this.showFrames(false); // paused: nothing will start soon
        return;
      }
      setTimeout(() => {
        if (!this.state.active.size) {
          this.showFrames(false);
        }
      }, TIMING.FRAMES_CLOSE_DELAY_MS);
    }

    /**
     * Records a resolved part: its link, how long it took, and that things are flowing again.
     * @param {Part} part
     * @param {PartResult} result
     * @param {number} startedAt
     */
    markResolved(part, result, startedAt) {
      // A link without "#name" gets its name from the part page (only a real part page).
      if (result.title && !part.link.includes('#')) {
        part.file = result.title;
        part.nameElement.textContent = part.nameElement.title = result.title;
      }
      part.url = result.url;
      part.error = null;
      this.state.times.push(performance.now() - startedAt);
      this.state.backoff = 0; // things are flowing again
      this.state.badPages = 0;
      this.setPartStatus(part, PART_STATUS.RESOLVED, TEXT.ready);
    }

    /**
     * Records a failed part, and stops the run when the site seems to have changed.
     * @param {Part} part
     * @param {PartResult} result
     */
    markFailed(part, result) {
      this.setPartStatus(part, PART_STATUS.FAILED, result.error ?? '');
      // Several unexpected pages in a row: the site probably changed. Stop instead of
      // burning through the whole list (and looking like a bot doing it).
      if (result.code === 'nobutton' && ++this.state.badPages >= CFG.siteChangedAfter && !this.isStopRequested()) {
        this.state.siteChanged = true;
        this.stop();
      }
    }

    /**
     * Takes one part through its tries until it is resolved, failed or stopped.
     * @param {Part} part
     * @returns {Promise<void>}
     */
    async runJob(part) {
      part.row.scrollIntoView({ block: 'nearest' });
      let limited = 0;
      for (let attempt = 0; ; attempt++) {
        if (!(await this.waitTurn(part))) {
          this.setPartStatus(part, PART_STATUS.QUEUED, TEXT.stopped);
          break;
        }
        const startedAt = performance.now();
        const result = await this.runAttempt(part, attempt);
        if (result.url) {
          this.markResolved(part, result, startedAt);
          break;
        }
        part.error = result.error;
        part.code = result.code || null;
        if (result.cancelled) {
          this.setPartStatus(part, PART_STATUS.QUEUED, TEXT.stopped);
          break;
        }
        if (result.status === HTTP_STATUS.TOO_MANY_REQUESTS && !this.isStopRequested() && ++limited < CFG.rateRetries) {
          this.coolDown(result.retryAfter);
          continue;
        }
        this.markFailed(part, result);
        break;
      }
      this.refresh();
    }

    /**
     * Resolves a queue of parts with a number of workers at once.
     * @param {Part[]} queue
     * @param {number} workerCount
     * @returns {Promise<void>}
     */
    async runQueue(queue, workerCount) {
      let next = 0;
      /**
       * One worker: takes the next part until the queue is empty or Pause is pressed.
       * @returns {Promise<void>}
       */
      const worker = async () => {
        while (!this.isStopRequested() && next < queue.length) {
          await this.runJob(queue[next++]);
        }
      };
      await Promise.all(Array.from({ length: Math.min(workerCount, queue.length) }, worker));
    }

    /**
     * Starts or resumes the run on the parts that are not resolved yet, or only on the failed ones.
     * @param {boolean} [onlyFailed]
     * @returns {Promise<void>}
     */
    async start(onlyFailed = false) {
      /**
       * Whether a part belongs in this run's queue.
       * @param {Part} part
       * @returns {boolean}
       */
      const needsAnotherGo = (part) => (onlyFailed
        ? part.status === PART_STATUS.FAILED
        : part.status !== PART_STATUS.RESOLVED);
      const queue = this.state.parts.filter(needsAnotherGo);
      if (!queue.length || this.isRunning()) {
        return;
      }
      queue.forEach((part) => this.setPartStatus(part, PART_STATUS.QUEUED, TEXT.queued));
      this.state.phase = RUN_PHASE.RUNNING;
      this.state.siteChanged = false;
      this.state.badPages = 0;
      const run = this.state.run = (this.state.run || 0) + 1;
      this.refresh();
      if (Date.now() < this.state.cooldownUntil) {
        this.cooldownTicker(); // still inside a rate-limit pause from before Pause
      } else {
        this.runningNote();
      }

      await this.runQueue(queue, this.state.conc);
      if (!onlyFailed) {
        await this.retryFailedParts();
      }

      this.state.phase = this.isStopRequested() ? RUN_PHASE.STOPPED : RUN_PHASE.FINISHED;
      this.refresh();
      this.finished(run);
    }

    /**
     * Automatic retries at the end, one part at a time. A removed file stays removed.
     * @returns {Promise<void>}
     */
    async retryFailedParts() {
      for (let pass = 0; pass < CFG.retries && !this.isStopRequested(); pass++) {
        const failed = this.state.parts.filter((part) => part.status === PART_STATUS.FAILED && part.code !== 'removed');
        if (!failed.length) {
          return;
        }
        setNote(this.note, 'warn', TEXT.retryPass(failed.length));
        failed.forEach((part) => this.setPartStatus(part, PART_STATUS.QUEUED, TEXT.queuedRetry));
        await this.runQueue(failed, 1);
      }
    }

    /**
     * Stops the run: cancels the parts in progress and says so.
     */
    stop() {
      this.state.phase = this.isRunning() ? RUN_PHASE.STOPPING : RUN_PHASE.STOPPED;
      this.state.active.forEach((activeAttempt) => activeAttempt.cancel());
      this.refresh();
      if (this.state.siteChanged) {
        setNote(this.note, 'err', TEXT.siteChanged);
      } else {
        setNote(this.note, 'warn', TEXT.stoppedNote);
      }
    }

    /**
     * Saves the finished run in Recent and sends it to the FitGirl tab that opened this one.
     */
    remember() {
      const links = this.resolvedLinks();
      if (!links.length || this.demo) {
        return;
      }
      const game = this.state.game || this.fileBase().replace(/_links$/, '').replace(/_/g, ' ');
      const entry = {
        id: this.state.runId ?? Date.now(), at: Date.now(), game,
        total: this.state.parts.length, ok: links.length, links,
      };
      recent.add(entry);
      // Only delivered if the opener really is a FitGirl page (targetOrigin check).
      try {
        if (window.opener) {
          OPENER_ORIGINS.forEach((origin) => window.opener.postMessage({ type: 'digrab:run', entry }, origin));
        }
      } catch {
        // Ignored: the opener closed or changed origin: the run is still saved in this tab's Recent.
      }
    }

    /**
     * Says how the run ended and copies the links, unless a new run started meanwhile.
     * @param {number} run
     * @returns {Promise<void>}
     */
    async finished(run) {
      this.remember();
      if (this.isStopRequested()) {
        return;
      }
      const resolvedCount = this.resolvedLinks().length;
      const total = this.state.parts.length;
      const copied = !this.demo && resolvedCount > 0 && await copyText(this.resolvedLinks().join('\n'));
      if (this.isRunning() || this.state.run !== run || this.state.isPanelClosed) {
        return; // a new run started while copying
      }
      const what = howToGetTheLinks(copied, resolvedCount);
      if (resolvedCount === total) {
        setNote(this.note, 'ok', createElement('b', {}, TEXT.allDone), what);
      } else {
        const summary = createElement('b', {}, TEXT.someFailed(resolvedCount, total));
        setNote(this.note, resolvedCount ? 'warn' : 'err', summary, what, TEXT.retryHint);
      }
    }
  }

  /**
   * Shows a part's status and text on its row.
   * @param {Part} part
   * @param {string} text
   */
  function renderPartRow(part, text) {
    part.dot.className = `dot ${part.status === PART_STATUS.QUEUED ? '' : part.status}`;
    part.statusElement.textContent = text;
    part.statusElement.title = text;
    part.row.classList.toggle('clickable', !!part.url);
    if (part.url && !part.row.hasAttribute('tabindex')) {
      part.row.tabIndex = 0;
      part.row.setAttribute('role', 'button');
    }
    if (part.status === PART_STATUS.RESOLVED) {
      part.row.classList.add('just-done'); // flashes once: adding the class again does not replay it
    }
  }

  /**
   * The sentence that says where the links are.
   * @param {boolean} copied
   * @param {number} resolvedCount
   * @returns {string}
   */
  function howToGetTheLinks(copied, resolvedCount) {
    if (copied) {
      return TEXT.linksCopied(resolvedCount);
    }
    return resolvedCount ? TEXT.useButtons : '';
  }

  /**
   * The FitGirl tab that opened this one answers for the list it sent (same nonce, checked origins both ways). Only
   * then the run starts by itself.
   * @param {string} nonce
   * @param {number} [wait]
   * @returns {Promise<boolean>}
   */
  function askOpener(nonce, wait = 3000) {
    return new Promise((resolve) => {
      const opener = window.opener;
      if (!opener) {
        return resolve(false);
      }
      /**
       * Settles the answer once and stops listening.
       * @param {boolean} confirmed
       */
      const done = (confirmed) => {
        window.removeEventListener('message', onMessage);
        clearTimeout(timeoutId);
        resolve(confirmed);
      };
      /**
       * The opener's answer: confirms when the nonce matches.
       * @param {MessageEvent} event
       */
      const onMessage = (event) => {
        if (event.source === opener && OPENER_ORIGINS.includes(event.origin) && event.data?.type === 'digrab:go' && event.data.nonce === nonce) {
          done(true);
        }
      };
      const timeoutId = setTimeout(() => done(false), wait);
      window.addEventListener('message', onMessage);
      try {
        OPENER_ORIGINS.forEach((origin) => opener.postMessage({ type: 'digrab:hello', nonce }, origin));
      } catch {
        done(false);
      }
    });
  }

  // ==================================================================== boot
  const FITGIRL_GAME_HOSTS = Object.freeze(['fitgirl-repacks.site', 'www.fitgirl-repacks.site']);

  /**
   * Which panel to show depends on the site and on what the address carries.
   */
  function boot() {
    if (location.hash === '#digrab-demo') {
      startDemo();
    } else if (location.hostname === 'paste.fitgirl-repacks.site') {
      listMode();
    } else if (FITGIRL_GAME_HOSTS.includes(location.hostname)) {
      bootGamePage();
    } else if (location.hostname === 'fuckingfast.co') {
      bootFuckingfastPage();
    } else {
      showWrongSite();
    }
  }

  /**
   * Starts the simulated run with sample links.
   */
  function startDemo() {
    history.replaceState(null, '', location.pathname + location.search);
    if (!window.__digrabTestConfig) {
      Object.assign(CFG, { backoff429: DEMO_TIMING.RATE_LIMIT_PAUSE_MS }); // a short pause reads better in a demo
    }
    ffMode(DEMO_LINKS, { demo: true, autostart: true });
  }

  /**
   * Game pages only (one post). The FuckingFast spoiler already holds every part link.
   */
  function bootGamePage() {
    const posts = document.querySelectorAll('article');
    if (posts.length === 1) {
      const titleElement = posts[0].querySelector('.entry-title');
      listMode({ scope: posts[0], collapsed: IS_USERSCRIPT, title: titleElement ? titleElement.textContent.trim() : '' });
    } else if (!IS_USERSCRIPT) {
      showWrongSite();
    }
  }

  /**
   * Says the script does not work on this site.
   */
  function showWrongSite() {
    const panel = createPanel();
    panel.body.append(createElement('div', { class: 'note warn' }, TEXT.wrongSite));
  }

  /**
   * Shows the run for a list in the address, the input box, or the small button.
   */
  function bootFuckingfastPage() {
    const { hadList, links, nonce, capped } = readListFromAddress();
    if (hadList && !links.length) {
      // Say so, instead of a silent pill while the FitGirl tab says the run started.
      const panel = createPanel();
      panel.body.append(createElement('div', { class: 'note warn', role: 'status' }, TEXT.noValidLinks));
    } else if (links.length || !IS_USERSCRIPT) {
      ffMode(links, { waitConfirm: nonce ? askOpener(nonce) : null, capped });
    } else {
      showPill();
    }
  }

  /**
   * A list passed in the address (#digrab=...): only fuckingfast part pages, and a sane number of them, whoever made
   * the link. The list leaves the address so a reload won't start over.
   * @returns {{ hadList: boolean, links: string[], nonce: string, capped: number }}
   */
  function readListFromAddress() {
    /** @type {{ hadList: boolean, links: string[], nonce: string, capped: number }} */
    const list = { hadList: false, links: [], nonce: '', capped: 0 };
    if (!location.hash.startsWith('#' + HASH_KEY)) {
      return list;
    }
    list.hadList = true;
    try {
      const data = JSON.parse(decodeURIComponent(location.hash.slice(HASH_KEY.length + 1)));
      list.nonce = typeof data?.nonce === 'string' ? data.nonce.slice(0, LIMITS.NONCE_MAX_LENGTH) : '';
      const all = parseLinks(Array.isArray(data) ? data : data?.links);
      if (all.length > MAX_PARTS) {
        list.capped = MAX_PARTS;
      }
      list.links = all.slice(0, MAX_PARTS);
    } catch {
      // Ignored: a malformed list in the address is treated as no list (the panel says so).
    }
    history.replaceState(null, '', location.pathname + location.search);
    return list;
  }

  /**
   * Userscript on a regular fuckingfast page: only a small button.
   */
  function showPill() {
    const pillHost = createElement('div');
    const root = pillHost.attachShadow({ mode: 'open' });
    /**
     * Replaces the small button with the full panel.
     */
    const open = () => {
      pillHost.remove();
      ffMode();
    };
    applyCss(root);
    root.append(createElement('button', { class: 'pill', onclick: open }, createBrandMark(), 'Digrab'));
    document.body.append(pillHost);
    window.__digrab = { show: open };
  }

  boot();
})();
