// ==UserScript==
// @name              Digrab
// @name:pt-BR        Digrab
// @namespace         https://github.com/paodelonga/digrab
// @version           2.4.0
// @description       Gets the direct download links (dl.fuckingfast.co) for the parts listed on a FitGirl game page or paste.
// @description:pt-BR Pega os links diretos de download (dl.fuckingfast.co) das partes listadas na página do jogo ou na paste da FitGirl.
// @author            paodelonga
// @license           MIT
// @homepageURL       https://github.com/paodelonga/digrab
// @supportURL        https://github.com/paodelonga/digrab/issues
// @updateURL         https://github.com/paodelonga/digrab/releases/latest/download/digrab.user.js
// @downloadURL       https://github.com/paodelonga/digrab/releases/latest/download/digrab.user.js
// @icon              data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCI+PHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiByeD0iMTQiIGZpbGw9IiMxNTE3MWMiLz48cGF0aCBkPSJNMzIgMTJ2MjhtLTEyLTEyIDEyIDEyIDEyLTEyTTE2IDUwaDMyIiBzdHJva2U9IiMzYjgyZjYiIHN0cm9rZS13aWR0aD0iNiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+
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

  // ------------------------------------------------------------------ config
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
  if (TEST_CFG && typeof TEST_CFG === 'object') {
    for (const [k, v] of Object.entries(TEST_CFG)) {
      const { min, max } = RANGE[k] ?? DEFAULT_TEST_RANGE;
      if (k in CFG && Number.isFinite(v) && v >= min && v <= max) {
        CFG[k] = v;
      }
    }
  }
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
    REOPEN_DOUBLE_CLICK_GRACE_MS: 600, // a double click right after opening does not minimize again
    PASTE_DECRYPT_WAIT_MS: 20_000, // PrivateBin decrypts after load: wait this long for the links
    FRAME_GROW_SETTLE_MS: 350, // the frame grows with a transition; center the captcha after it
    REQUEST_RECHECK_MS: 2_000, // while a request is in flight, look again this much later
    TURNSTILE_LOAD_TIMEOUT_MS: 6_000, // never wait forever on a blocked or slow script
    COOLDOWN_TICK_MS: 1_000, // the pause countdown in the note
    COOLDOWN_POLL_MS: 250, // how often a waiting part checks for a free slot
    FRAMES_CLOSE_DELAY_MS: 400, // the next part starting right away should not make the frames blink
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
  const EVENT_HANDLER_PREFIX = 'on'; // h() turns an "onclick" attribute into a listener
  // Part links: fuckingfast.co/<id>, optionally #<file name>. File names can hold ( ) [ ] ',
  // so those are allowed inside a link and only trimmed when they trail it unbalanced.
  const FF_RE = /https?:\/\/(?:www\.)?fuckingfast\.co\/[^\s"<>]+/gi;
  const PART_PATH_RE = /^\/[A-Za-z0-9]+$/;
  const MAX_PARTS = 500;
  const VIEW_W = 640; // width a part page is laid out at before it is scaled into its thumbnail
  const DL_RE = /https:\/\/dl\.fuckingfast\.co\/[^\s"'<>\\]+/;
  const IS_USERSCRIPT = typeof GM_info !== 'undefined' || typeof GM !== 'undefined';
  const SOURCE = `(${digrab.toString()})();`;

  // ------------------------------------------------------------------- i18n
  const STRINGS = {
    pt: {
      minimize: 'Minimizar', close: 'Fechar',
      reading: 'Procurando os links...',
      noLinks: 'Nenhum link do fuckingfast.co nesta página.',
      found: (n) => `${n} parte${n === 1 ? '' : 's'} do FuckingFast. Marque as que você quer baixar.`,
      filter: 'Filtrar (ex.: part0, optional)',
      all: 'Todas', none: 'Nenhuma',
      go: (n) => `Obter links diretos (${n})`,
      goNone: 'Marque pelo menos uma parte',
      popupBlocked: 'O navegador bloqueou a nova aba. ',
      openHere: 'Abra ela aqui',
      openedUS: (n) => `A aba do FuckingFast já está aberta e processando ${n} parte${n === 1 ? '' : 's'}, acompanhe por ela.`,
      consoleStep: 'Na nova aba aperte: F12, aba Console, Ctrl+V e Enter. ',
      scriptCopied: 'O script já foi copiado para a área de transferência, basta colar. ',
      scriptNotCopied: 'Não consegui copiar o Script, use o botão abaixo. ',
      allowPasting: 'Na primeira vez o navegador pede para digitar "allow pasting" e dar Enter.',
      copyScript: 'Copiar script', copied: 'Copiado', copyFailed: 'Não copiou',
      shiftTip: 'Arraste para marcar várias. Shift+clique marca um intervalo.',
      copyList: 'Copiar lista de partes',
      wrongSite: 'Abra a página de um jogo da FitGirl, uma paste da FitGirl ou uma página do fuckingfast.co.',
      history: 'Recentes',
      historyEmpty: 'Os links que você obtiver aparecem aqui.',
      historyNote: 'Links antigos podem parar de funcionar; se isso acontecer, rode de novo.',
      historyItem: (ok, total) => `${ok} de ${total} link${total === 1 ? '' : 's'}`,
      clearHistory: 'Limpar', copyShort: 'Copiar',
      inputHelp: 'Cole os links do fuckingfast.co, um por linha (o texto inteiro da paste também serve).',
      linksCount: (n) => `${n} link${n === 1 ? '' : 's'}`,
      begin: 'Iniciar',
      queued: 'Na fila', queuedRetry: 'Na fila (nova tentativa)',
      opening: 'Abrindo', checking: 'Verificando',
      retrying: (a, b) => `Nova tentativa (${a}/${b})`,
      requesting: 'Obtendo o link', ready: 'Pronta', stopped: 'Parada',
      timeout: 'Tempo esgotado',
      leftSite: 'A página da parte abriu outro site (pode ser o download ou um anúncio). Tente de novo.',
      removed: 'Arquivo removido',
      noButton: 'Página diferente do esperado: abra a parte no navegador para ver.',
      siteChanged: 'Várias partes seguidas mostraram uma página diferente do esperado, então parei. O site pode ter mudado: abra uma parte no navegador para conferir.',
      cfCheck: 'Cloudflare: clique no quadro',
      stuck: 'Travou, veja se tem algum Captcha no quadro',
      wait429: (s) => `Pausa: ${s}s`,
      rateLimited: 'O FuckingFast limitou as requisições (HTTP 429)',
      cooldown: (s, n) => `O FuckingFast limitou as requisições. Aguardando ${s}s para continuar com ${n} parte${n === 1 ? '' : 's'} por vez.`,
      runDone: (ok, total) => `Links prontos: ${ok} de ${total}. `,
      fromLink: (n) => `Lista recebida pelo link (${n} parte${n === 1 ? '' : 's'}). Confira e clique em Iniciar.`,
      capped: (n) => ` Só as primeiras ${n} partes foram carregadas.`,
      noValidLinks: 'O link trouxe uma lista, mas nenhum item é uma página de parte do fuckingfast.co (fuckingfast.co/<id>). Nada foi aberto.',
      demoBadge: 'Demo',
      demoNote: 'Modo demonstração: links de exemplo, nenhuma página de parte é aberta e nada é baixado. Quando carrega, o captcha é o widget real da Cloudflare com a chave de teste oficial.',
      framesHint: 'Se aparecer um Captcha aqui, clique nele.',
      perTime: (n) => `${n} parte${n === 1 ? '' : 's'} por vez`,
      perTimeTitle: 'Quantas partes ao mesmo tempo',
      statOk: 'prontas', statFail: 'falhas', statLeft: 'restantes', statEta: 'faltando',
      start: 'Iniciar', stop: 'Parar', resume: 'Continuar',
      retryFails: (n) => `Tentar de novo (${n})`,
      copyLinks: (n) => `Copiar ${n} link${n === 1 ? '' : 's'}`,
      save: 'Salvar como .txt',
      working: 'Processando. Deixe esta aba aberta (o painel pode ser minimizado). Quadro roxo precisa de um clique seu.',
      background: 'A aba está em segundo plano e o navegador pode ficar um pouco lento.',
      retryPass: (n) => `Tentando de novo ${n} parte${n === 1 ? '' : 's'}, uma de cada vez.`,
      stoppedNote: 'Parado. "Continuar" retoma de onde parou.',
      allDone: 'Terminou. ',
      someFailed: (ok, total) => `${ok} de ${total} prontas. `,
      linksCopied: (n) => `${n} link${n === 1 ? '' : 's'} copiado${n === 1 ? '' : 's'}, agora é só colar no seu gerenciador de downloads :)`,
      useButtons: 'Use "Copiar" ou "Salvar como .txt" para pegar os links.',
      retryHint: ' As partes que falharam podem ser tentadas de novo em "Tentar de novo".',
      confirmClose: 'O Digrab ainda está rodando. Parar e fechar?',
      linkCopied: 'Link copiado',
      failedLine: 'FALHOU', notProcessed: 'não processada',
    },
    en: {
      minimize: 'Minimize', close: 'Close',
      reading: 'Looking for links...',
      noLinks: 'No fuckingfast.co links on this page.',
      found: (n) => `${n} FuckingFast part${n === 1 ? '' : 's'}. Tick the ones you want.`,
      filter: 'Filter (e.g. part0, optional)',
      all: 'All', none: 'None',
      go: (n) => `Get direct links (${n})`,
      goNone: 'Tick at least one part',
      popupBlocked: 'The browser blocked the new tab. ',
      openHere: 'Open it here',
      openedUS: (n) => `The fuckingfast tab is open and working on ${n} part${n === 1 ? '' : 's'}. Follow it there.`,
      consoleStep: 'In the new tab: F12, Console tab, Ctrl+V, Enter. ',
      scriptCopied: 'The script is already in your clipboard. ',
      scriptNotCopied: 'Could not copy the script, use the button below. ',
      allowPasting: 'The first time, the browser asks you to type "allow pasting".',
      copyScript: 'Copy script', copied: 'Copied', copyFailed: 'Couldn’t copy',
      shiftTip: 'Drag to tick several. Shift+click ticks a range.',
      copyList: 'Copy part list',
      wrongSite: 'Open a FitGirl game page, a FitGirl paste or a fuckingfast.co page.',
      history: 'Recent',
      historyEmpty: 'Links you grab show up here.',
      historyNote: 'Old links may stop working; if so, run it again.',
      historyItem: (ok, total) => `${ok} of ${total} link${total === 1 ? '' : 's'}`,
      clearHistory: 'Clear', copyShort: 'Copy',
      inputHelp: 'Paste the fuckingfast.co links, one per line (the whole paste text works too).',
      linksCount: (n) => `${n} link${n === 1 ? '' : 's'}`,
      begin: 'Start',
      queued: 'Queued', queuedRetry: 'Queued (retry)',
      opening: 'Opening', checking: 'Checking',
      retrying: (a, b) => `Retrying (${a}/${b})`,
      requesting: 'Asking for the link', ready: 'Done', stopped: 'Stopped',
      timeout: 'Timed out',
      leftSite: 'The part page went to another site (the download or an ad). Try again.',
      removed: 'File removed',
      noButton: 'Unexpected page: open the part in the browser to check it.',
      siteChanged: 'Several parts in a row showed an unexpected page, so the run stopped. The site may have changed: open a part in the browser to check.',
      cfCheck: 'Cloudflare: click the frame',
      stuck: 'Stuck, check the frame for a captcha',
      wait429: (s) => `Paused: ${s}s`,
      rateLimited: 'FuckingFast is rate limiting (HTTP 429)',
      cooldown: (s, n) => `FuckingFast is rate limiting. Waiting ${s}s, then continuing with ${n} part${n === 1 ? '' : 's'} at a time.`,
      runDone: (ok, total) => `Links ready: ${ok} of ${total}. `,
      fromLink: (n) => `List received from the link (${n} part${n === 1 ? '' : 's'}). Check it and press Start.`,
      capped: (n) => ` Only the first ${n} parts were loaded.`,
      noValidLinks: 'The link carried a list, but none of it is a fuckingfast.co part page (fuckingfast.co/<id>). Nothing was opened.',
      demoBadge: 'Demo',
      demoNote: 'Demo mode: sample links, no part page is opened and nothing is downloaded. When it loads, the captcha is the real Cloudflare widget with its official test key.',
      framesHint: 'If a captcha shows up here, click it.',
      perTime: (n) => `${n} part${n === 1 ? '' : 's'} at a time`,
      perTimeTitle: 'How many parts at the same time',
      statOk: 'done', statFail: 'failed', statLeft: 'left', statEta: 'remaining',
      start: 'Start', stop: 'Stop', resume: 'Resume',
      retryFails: (n) => `Retry failed (${n})`,
      copyLinks: (n) => `Copy ${n} link${n === 1 ? '' : 's'}`,
      save: 'Save as .txt',
      working: 'Working. Keep this tab open (you can minimize the panel). A purple frame needs a click from you.',
      background: 'This tab is in the background and the browser may slow it down.',
      retryPass: (n) => `Retrying ${n} part${n === 1 ? '' : 's'}, one at a time.`,
      stoppedNote: 'Stopped. "Resume" picks up where it left off.',
      allDone: 'Finished. ',
      someFailed: (ok, total) => `${ok} of ${total} done. `,
      linksCopied: (n) => `${n} link${n === 1 ? '' : 's'} copied, paste ${n === 1 ? 'it' : 'them'} into your download manager.`,
      useButtons: 'Use "Copy" or "Save as .txt" to get the links.',
      retryHint: ' Failed parts can be retried with "Retry failed".',
      confirmClose: 'Digrab is still running. Stop and close?',
      linkCopied: 'Link copied',
      failedLine: 'FAILED', notProcessed: 'not processed',
    },
  };
  const T = STRINGS[/^pt/i.test(navigator.language || '') ? 'pt' : 'en'];

  // ------------------------------------------------------------------ utils
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // Trailing punctuation from prose ("see https://…/abc)." or "'https://…/abc',") is not part
  // of the link; a ) or ] is kept when the link itself opened it, as in "Game (v1.2).part01.rar".
  const trimLink = (u) => {
    for (;;) {
      const last = u.slice(-1);
      const pair = { ')': '(', ']': '[' }[last];
      if (/[.,;:'!?]/.test(last) || (pair && u.split(pair).length <= u.split(last).length - 1)) {
        u = u.slice(0, -1);
      } else {
        return u;
      }
    }
  };
  // Every way links come in (a FitGirl page, pasted text, the #digrab= address) goes through
  // here: http and www become the canonical https://fuckingfast.co, and only part pages
  // (fuckingfast.co/<id>) are kept, so a crafted or odd link cannot point the run elsewhere.
  const parseLinks = (input) => {
    const text = Array.isArray(input) ? input.join('\n') : String(input ?? '');
    const links = (text.match(FF_RE) || []).map(trimLink).map((u) => u.replace(/^https?:\/\/(?:www\.)?/i, 'https://'));
    return [...new Set(links.filter((u) => isPartLink(u.split('#')[0])))];
  };
  const isPartLink = (u) => {
    try {
      const url = new URL(u);
      return url.protocol === 'https:' && url.hostname === 'fuckingfast.co' && PART_PATH_RE.test(url.pathname);
    } catch {
      return false;
    }
  };

  // Control and bidi characters never belong in a file name. A %0A in a crafted link would
  // otherwise start a new line in the .txt export (a download manager reads that as input).
  // eslint-disable-next-line no-control-regex -- matching control characters is the point
  const CTRL_RE = /[\u0000-\u001f\u007f-\u009f\u061c\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g;
  const clean = (s) => String(s ?? '').replace(CTRL_RE, ' ').replace(/\s+/g, ' ').trim();
  const fileNameOf = (u) => {
    const raw = u.includes('#') ? u.split('#').pop() : u.split('/').pop();
    let name;
    try {
      name = decodeURIComponent(raw);
    } catch {
      name = raw;
    }
    return clean(name).slice(0, LIMITS.FILE_NAME_LENGTH) || raw.slice(0, LIMITS.FILE_NAME_LENGTH);
  };
  // Safe for a saved file name on every OS, keeping letters of any script (é, ü, 日本).
  const safeFileName = (s) => clean(s).replace(/[^\p{L}\p{N}._-]+/gu, '_').replace(/^[_.]+|_+$/g, '').slice(0, LIMITS.SAVED_FILE_NAME_LENGTH) || 'links';

  // Common prefix of the file names, so the list shows just "part01.rar".
  // Optional files (fg-optional-*.bin) don't share it, so the parts decide when present.
  const namePrefix = (all) => {
    const parts = all.filter((n) => /\.part\d+\.rar$/i.test(n));
    const names = parts.length >= LIMITS.MIN_FILES_FOR_PREFIX ? parts : all;
    if (names.length < LIMITS.MIN_FILES_FOR_PREFIX) {
      return '';
    }
    let p = names[0];
    for (const s of names) {
      while (p && !s.startsWith(p)) {
        p = p.slice(0, -1);
      }
    }
    p = p.replace(/[^._\-\s]*$/, '');
    return p.length >= LIMITS.MIN_PREFIX_LENGTH ? p : '';
  };
  const shortName = (name, prefix) => (prefix && name.startsWith(prefix) && name.slice(prefix.length)) || name;
  const gameName = (prefix) => prefix
    .replace(/fitgirl-repacks\.site/i, '').replace(/[_.]+/g, ' ').replace(/(\s*-+\s*)+$/, '').trim();

  const fmtTime = (ms) => {
    const s = Math.max(0, Math.round(ms / MS_PER_SECOND));
    return s < SECONDS_PER_MINUTE ? `${s}s`
      : `${Math.floor(s / SECONDS_PER_MINUTE)}min ${String(s % SECONDS_PER_MINUTE).padStart(TWO_DIGITS, '0')}s`;
  };

  const waitFor = async (fn, timeout, every = 300) => {
    const end = Date.now() + timeout;
    for (;;) {
      const v = fn();
      if (v || Date.now() > end) {
        return v;
      }
      await sleep(every);
    }
  };

  // Recent runs, kept in this browser only (fuckingfast.co storage). Storage can be
  // blocked or empty (private windows), so every access is guarded.
  const HISTORY_KEY = 'digrab:history';
  const HISTORY_MAX = 15;
  const recent = {
    list() { // storage is shared with the page's own scripts, so every entry is checked on read
      try {
        const all = JSON.parse(localStorage.getItem(HISTORY_KEY));
        return Array.isArray(all) ? all.map(cleanEntry).filter(Boolean).slice(0, HISTORY_MAX) : [];
      } catch {
        return [];
      }
    },
    add(entry) {
      try {
        const all = [entry, ...this.list().filter((e) => e.id !== entry.id)].slice(0, HISTORY_MAX);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(all));
      } catch {}
    },
    clear() {
      try {
        localStorage.removeItem(HISTORY_KEY);
      } catch {}
    },
  };
  const fmtDate = (ts) => {
    try {
      return new Date(ts).toLocaleString(navigator.language, { dateStyle: 'short', timeStyle: 'short' });
    } catch {
      return '';
    }
  };

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
    try { // fallback for Firefox without focus / older browsers
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  function saveFile(name, text) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), TIMING.SAVED_FILE_URL_LIFETIME_MS);
  }

  // h('div', { class: 'x', onclick }, 'text', child)
  function h(tag, attrs = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) {
        continue;
      }
      if (k === 'class') {
        el.className = v;
      } else if (k === 'style') {
        el.style.cssText = v;
      } else if (k.startsWith('on')) {
        el.addEventListener(k.slice(EVENT_HANDLER_PREFIX.length), v);
      } else if (k in el) {
        el[k] = v;
      } else {
        el.setAttribute(k, v);
      }
    }
    for (const c of kids.flat()) {
      if (c !== null && c !== undefined && c !== false) {
        el.append(c instanceof Node ? c : String(c));
      }
    }
    return el;
  }

  // replaceChildren() turns null/false into the text "null"/"false"; this skips them.
  const fill = (el, ...kids) => el.replaceChildren(
    ...kids.flat().filter((k) => k !== null && k !== undefined && k !== false),
  );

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
      --focus: #93c5fd; --link: #7fb0ff; --scroll: #4b5361;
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
      height: var(--h-lg); padding: 0 var(--sp-6); font: var(--fw-bold) var(--fs-md)/1 var(--font);
      background: var(--surface-1); color: var(--text); border: 1px solid var(--line); border-radius: var(--r-full);
      cursor: pointer; box-shadow: var(--shadow-1); }
    .pill:hover { background: var(--surface-2); }

    /* ---- motion ---- */
    @keyframes pulse { 50% { opacity: .35; } }
    @keyframes panel-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
    @keyframes note-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
    @keyframes done-flash { from { background: var(--ok-flash); } to { background: transparent; } }
    .panel { animation: panel-in var(--t-slow) var(--ease) both; }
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

  // The paste site has a CSP that blocks inline <style>; a constructed sheet is allowed.
  function applyCss(root) {
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
      root.adoptedStyleSheets = [sheet];
    } catch {
      root.append(h('style', {}, CSS));
    }
  }

  function createPanel() {
    const host = h('div', { id: 'digrab' });
    const root = host.attachShadow({ mode: 'open' });
    const body = h('div', { class: 'body' });
    const badge = h('span', { class: 'badge' });
    const title = h('span', { class: 'title' }, 'Digrab');
    // Window/document listeners are tied to the panel: closing it removes them all.
    const life = new AbortController();
    let openedAt = 0;
    const api = {
      body, badge, onclose: null, signal: life.signal,
      setTitle(t) {
        title.textContent = t;
        title.title = t;
      },
      minimize() {
        panel.classList.add('min');
        minBtn.setAttribute('aria-expanded', 'false');
      },
      isMin: () => panel.classList.contains('min'),
      restore() {
        if (!api.isMin()) {
          return;
        }
        panel.classList.remove('min');
        minBtn.setAttribute('aria-expanded', 'true');
        openedAt = Date.now();
      },
      close() {
        if (api.onclose?.() === false) {
          return;
        }
        life.abort();
        host.remove();
        delete window.__digrab;
      },
      show() {
        api.restore();
        if (!host.isConnected) {
          document.body.append(host);
        }
      },
    };
    const toggle = () => (api.isMin() ? api.restore() : api.minimize());
    const minBtn = h('button', { class: 'iconbtn', title: T.minimize, 'aria-label': T.minimize, 'aria-expanded': 'true', onclick: toggle }, '–');
    const panel = h('div', { class: 'panel', role: 'region', 'aria-label': 'Digrab' },
      h('div', {
        class: 'head',
        // Minimized: one click anywhere on the bar opens it. Open: double-click minimizes,
        // unless that double-click is the one whose first click just opened it.
        onclick: (e) => {
          if (api.isMin() && !e.target.closest('button')) {
            api.restore();
          }
        },
        ondblclick: (e) => {
          if (!e.target.closest('button') && Date.now() - openedAt > TIMING.REOPEN_DOUBLE_CLICK_GRACE_MS) {
            api.minimize();
          }
        },
      },
      title, badge, h('span', { class: 'sp' }),
      minBtn,
      h('button', { class: 'iconbtn', title: T.close, 'aria-label': T.close, onclick: () => api.close() }, '×')),
      body);
    applyCss(root);
    root.append(panel);
    document.body.append(host);
    window.__digrab = api;
    return api;
  }

  // Replace the content and style of a message box. No innerHTML anywhere.
  const setNote = (el, kind, ...content) => {
    const changed = el.dataset.kind !== (kind || '');
    el.dataset.kind = kind || '';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', changed ? 'polite' : 'off'); // announce new messages, not every countdown tick
    fill(el, ...content);
    if (!changed) {
      return;
    } // same kind (e.g. a countdown tick): update the text, no animation
    el.className = `note ${kind || ''}`;
    void el.offsetWidth; // restart the entrance animation
    el.classList.add('pop');
  };

  // ---------------------------------------------------------------- Recent
  // The list of past runs. The fuckingfast tab saves each run and also sends it to the
  // FitGirl tab that opened it (postMessage), which keeps its own copy, so Recent works
  // on both sites even though each site has its own storage.
  const OPENER_ORIGINS = ['https://fitgirl-repacks.site', 'https://paste.fitgirl-repacks.site'];
  const DL_HOST_RE = /^https:\/\/([\w-]+\.)*fuckingfast\.co\//;
  const cleanEntry = (e) => {
    if (!e || typeof e !== 'object' || !Array.isArray(e.links)) {
      return null;
    }
    const links = e.links.filter((l) => typeof l === 'string' && DL_HOST_RE.test(l) && !/\s/.test(l) && clean(l) === l).slice(0, LIMITS.RECENT_LINKS_PER_RUN);
    if (!links.length) {
      return null;
    }
    return {
      id: Number(e.id) || Date.now(),
      at: Number(e.at) || Date.now(),
      game: clean(e.game).slice(0, LIMITS.RECENT_GAME_NAME_LENGTH),
      total: Math.max(links.length, Math.min(Number(e.total) || 0, LIMITS.RECENT_LINKS_PER_RUN)),
      ok: links.length,
      links,
    };
  };

  function recentView({ heading = true } = {}) {
    const el = h('div', { class: 'hist' });
    const render = () => {
      const all = recent.list();
      const clear = h('button', { class: 'btn sm', onclick: () => {
        recent.clear();
        render();
      } }, T.clearHistory);
      const rows = all.map((e) => {
        const copyBtn = h('button', {
          class: 'btn sm',
          onclick: async () => {
            copyBtn.textContent = (await copyText(e.links.join('\n'))) ? T.copied : T.copyFailed;
            setTimeout(() => {
              copyBtn.textContent = T.copyShort;
            }, TIMING.LABEL_RESET_MS);
          },
        }, T.copyShort);
        const saveBtn = h('button', {
          class: 'btn sm',
          title: T.save, 'aria-label': T.save,
          onclick: () => saveFile(`${safeFileName(e.game || 'links')}_links.txt`, e.links.join('\n') + '\n'),
        }, '.txt');
        return h('div', { class: 'item' },
          h('div', { class: 'stack' },
            h('span', { class: 'name', title: e.game }, e.game || '—'),
            h('span', { class: 'meta' }, `${T.historyItem(e.ok, e.total)} · ${fmtDate(e.at)}`)),
          copyBtn, saveBtn);
      });
      fill(el,
        heading || all.length ? h('div', { class: 'hist-head' }, heading ? T.history : null, h('span', { class: 'sp' }), all.length ? clear : null) : null,
        all.length ? h('div', { class: 'list' }, rows) : h('div', { class: 'hint' }, T.historyEmpty),
        all.length ? h('div', { class: 'hint' }, T.historyNote) : null);
    };
    render();
    return { el, render };
  }

  // ================================================ part list (paste or game page)
  // `scope`: where to look for links. `minimized`: start as a small bar (game pages,
  // where people are just browsing). `title`: game name when the page has one.
  async function listMode({ scope = document, minimized = false, title = '' } = {}) {
    const collect = () => parseLinks([...scope.querySelectorAll('a[href*="fuckingfast.co"]')].map((a) => a.href));
    // A game page is complete at document-idle: no links now means none at all, and no panel.
    if (minimized && !collect().length) {
      return;
    }
    const ui = createPanel();
    if (minimized) {
      ui.minimize();
    }
    const note = h('div', { class: 'note' }, T.reading);
    ui.body.append(note);

    // PrivateBin decrypts the paste after load, so wait for the links to appear.
    const links = await waitFor(() => {
      const l = collect();
      return l.length ? l : null;
    }, minimized ? 0 : TIMING.PASTE_DECRYPT_WAIT_MS);
    if (!links) {
      if (minimized) {
        return ui.close();
      }
      return setNote(note, 'warn', T.noLinks);
    }

    const items = links.map((link) => ({ link, file: fileNameOf(link), checked: true }));
    const prefix = namePrefix(items.map((i) => i.file));
    const game = title || gameName(prefix);
    if (game) {
      ui.setTitle(game);
    }

    let last = -1;
    const go = h('button', { class: 'btn primary big' });
    const filter = h('input', { type: 'text', placeholder: T.filter, 'aria-label': T.filter });
    const list = h('div', { class: 'list' });
    const help = h('div', { class: 'note' });

    const update = () => {
      const n = items.filter((i) => i.checked).length;
      go.textContent = n ? T.go(n) : T.goNone;
      go.disabled = !n;
      ui.badge.textContent = `${n}/${items.length}`;
    };
    const visible = () => items.filter((i) => !i.row.classList.contains('hide'));
    const setAll = (v) => {
      visible().forEach((i) => {
        i.checked = i.box.checked = v;
      });
      update();
    };

    // Mouse on any part of a row (box or name): click toggles, drag ticks/unticks every
    // row it passes (the first row decides which), Shift+click applies a range.
    // The mouse path sets the state itself and swallows the click that follows, because
    // the click a <label> forwards to its box can lose the Shift key in some browsers.
    // Touch and keyboard keep the native checkbox behaviour.
    let drag = null;
    let swallowClick = false;
    const sync = () => {
      items.forEach((x) => {
        x.checked = x.box.checked;
      });
      update();
    };
    const endDrag = () => {
      drag = null;
      list.classList.remove('dragging');
      setTimeout(() => {
        swallowClick = false;
      }, 0); // the click (if any) fires before this
    };
    window.addEventListener('pointerup', endDrag, { signal: ui.signal });
    window.addEventListener('pointercancel', endDrag, { signal: ui.signal });
    window.addEventListener('blur', endDrag, { signal: ui.signal });

    items.forEach((it, idx) => {
      it.box = h('input', { type: 'checkbox', checked: true });
      it.row = h('label', { class: 'item clickable', title: it.file },
        it.box, h('span', { class: 'name' }, shortName(it.file, prefix)));
      it.row.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || e.pointerType === 'touch') {
          return;
        }
        e.preventDefault();
        swallowClick = true;
        const value = !it.box.checked;
        if (e.shiftKey && last >= 0) {
          const [a, b] = [Math.min(last, idx), Math.max(last, idx)];
          for (let k = a; k <= b; k++) {
            if (!items[k].row.classList.contains('hide')) {
              items[k].box.checked = value;
            }
          }
        } else {
          it.box.checked = value;
          drag = { value };
          list.classList.add('dragging');
        }
        last = idx;
        sync();
      });
      it.row.addEventListener('pointerenter', (e) => {
        if (drag && !(e.buttons & 1)) {
          return endDrag();
        } // released outside the window
        if (!drag || it.box.checked === drag.value) {
          return;
        }
        it.box.checked = drag.value;
        sync();
      });
      it.row.addEventListener('click', (e) => {
        if (swallowClick) {
          e.preventDefault();
        } // stops the label from toggling the box again
      });
      it.box.addEventListener('click', (e) => {
        if (swallowClick) {
          e.preventDefault();
          return;
        }
        last = idx; // keyboard (Space) or touch: the box already toggled itself
        sync();
      });
      list.append(it.row);
    });

    filter.addEventListener('input', () => {
      const q = filter.value.trim().toLowerCase();
      items.forEach((i) => i.row.classList.toggle('hide', !!q && !i.file.toLowerCase().includes(q)));
    });

    go.addEventListener('click', async () => {
      if (go.dataset.busy) {
        return;
      } // a double click opens one tab, not two
      go.dataset.busy = '1';
      setTimeout(() => {
        delete go.dataset.busy;
      }, TIMING.LABEL_RESET_MS);
      const sel = items.filter((i) => i.checked).map((i) => i.link);
      const target = new URL(sel[0]);
      // The nonce lets the new tab ask this page "did you send me?" before it starts on its own.
      const nonce = [...crypto.getRandomValues(new Uint8Array(LIMITS.NONCE_BYTES))].map((x) => x.toString(HEX_RADIX).padStart(TWO_DIGITS, '0')).join('');
      sent.add(nonce);
      target.hash = HASH_KEY + encodeURIComponent(JSON.stringify({ links: sel, nonce }));

      // Console mode: copy the script before opening the tab, since the new tab takes focus.
      const copied = IS_USERSCRIPT ? false : await copyText(SOURCE);
      const tab = window.open(target.href, '_blank');

      if (!tab) {
        setNote(help, 'warn', T.popupBlocked, h('a', { href: target.href, target: '_blank', rel: 'opener' }, T.openHere));
      } else if (IS_USERSCRIPT) {
        setNote(help, 'ok', T.openedUS(sel.length));
      } else {
        const again = h('button', { class: 'btn', onclick: async () => {
          again.textContent = (await copyText(SOURCE)) ? T.copied : T.copyFailed;
        } }, T.copyScript);
        setNote(help, copied ? 'ok' : 'warn',
          h('b', {}, T.consoleStep), copied ? T.scriptCopied : T.scriptNotCopied, T.allowPasting,
          h('div', { class: 'row', style: 'margin-top:6px' }, again));
      }
    });

    const copyList = h('button', {
      class: 'btn end',
      onclick: async () => {
        const ok = await copyText(items.filter((i) => i.checked).map((i) => i.link).join('\n'));
        copyList.textContent = ok ? T.copied : T.copyFailed;
        setTimeout(() => {
          copyList.textContent = T.copyList;
        }, TIMING.LABEL_RESET_MS);
      },
    }, T.copyList);

    // Recent (collapsed), filled by the runs the fuckingfast tab sends back.
    const rv = recentView({ heading: false });
    const recentBox = h('details', { class: 'recent' }, h('summary', {}, T.history), rv.el);
    const sent = new Set();
    window.addEventListener('message', (e) => {
      if (e.origin !== 'https://fuckingfast.co') {
        return;
      }
      if (e.data?.type === 'digrab:hello') { // the tab we opened checks in before starting
        if (sent.delete(e.data.nonce)) {
          e.source?.postMessage({ type: 'digrab:go', nonce: e.data.nonce }, e.origin);
        }
        return;
      }
      if (e.data?.type !== 'digrab:run') {
        return;
      }
      const entry = cleanEntry(e.data.entry);
      if (!entry) {
        return;
      }
      recent.add(entry);
      rv.render();
      recentBox.open = true;
      const copyRun = h('button', {
        class: 'btn sm',
        onclick: async () => {
          copyRun.textContent = (await copyText(entry.links.join('\n'))) ? T.copied : T.copyFailed;
        },
      }, T.copyLinks(entry.ok));
      setNote(help, 'ok', h('b', {}, T.runDone(entry.ok, entry.total)), copyRun);
    }, { signal: ui.signal });

    setNote(note, '', T.found(links.length));
    ui.body.append(
      h('div', { class: 'row' }, filter,
        h('button', { class: 'btn', onclick: () => setAll(true) }, T.all),
        h('button', { class: 'btn', onclick: () => setAll(false) }, T.none)),
      list, go, help,
      h('div', { class: 'row' }, h('span', { class: 'hint' }, T.shiftTip), copyList),
      recentBox);
    update();
  }

  // ============================================================ one part
  // The box around a part page (see .pf in the CSS). Returns the box; `release()` stops
  // sizing it once the part is done.
  const frameSizer = typeof ResizeObserver === 'function' ? new ResizeObserver((entries) => {
    for (const e of entries) {
      if (e.contentRect.width) {
        e.target.style.setProperty('--s', String(e.contentRect.width / VIEW_W));
      }
    }
  }) : null;
  function partFrame(iframe, extraClass = '') {
    const box = h('div', { class: `pf ${extraClass}`.trim() }, iframe);
    frameSizer?.observe(box);
    // No scrollbars drawn over the page (it still scrolls, e.g. to centre a captcha).
    iframe.addEventListener('load', () => {
      try {
        iframe.contentDocument.documentElement.style.scrollbarWidth = 'none';
      } catch {}
    });
    box.release = () => frameSizer?.unobserve(box);
    return box;
  }

  function resolvePart(link, { mount, onState }) {
    const page = new URL(link);
    page.hash = '';
    const frame = h('iframe', { title: fileNameOf(link) });
    const box = partFrame(frame);
    let done = false;
    let armed = null;
    let title = '';
    let clicker = 0;
    let timer = 0;
    let attn = 0;
    let inFlight = false;
    const clickTimers = [];
    let resolveP;
    const promise = new Promise((r) => {
      resolveP = r;
    });

    // The time limit runs while the script is working. While a part waits for you
    // (a captcha) it gets a much longer one, so solving it never races the clock.
    const limit = (ms) => {
      clearTimeout(timer);
      timer = setTimeout(() => finish({ error: T.timeout, code: 'timeout' }), ms);
    };
    const needsYou = (text) => {
      if (done) {
        return;
      }
      box.classList.add('att');
      box.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      setTimeout(() => centerCaptcha(frame), TIMING.FRAME_GROW_SETTLE_MS);
      limit(CFG.attentionTimeout);
      onState(text, 'att');
    };
    const working = () => {
      if (!box.classList.contains('att')) {
        return;
      }
      box.classList.remove('att');
      limit(CFG.timeout);
      watch(CFG.attentionAfter); // a second check on the same part gets flagged too
    };
    // Waiting on the server is not "stuck": check again later instead of asking for a click.
    const watch = (ms) => {
      clearTimeout(attn);
      attn = setTimeout(() => (inFlight ? watch(TIMING.REQUEST_RECHECK_MS) : needsYou(T.stuck)), ms);
    };
    limit(CFG.timeout);
    watch(CFG.attentionAfter);

    function finish(res) {
      if (done) {
        return;
      }
      done = true;
      clearInterval(clicker);
      clearTimeout(timer);
      clearTimeout(attn);
      clickTimers.forEach(clearTimeout);
      try {
        frame.src = 'about:blank';
      } catch {}
      box.release();
      box.remove();
      resolveP({ title, ...res });
    }

    // Only accept a fuckingfast download URL. The first click on the page opens
    // an ad through window.open; those URLs are ignored and the popup never opens.
    const take = (u) => {
      if (!u) {
        return false;
      }
      let url;
      try {
        url = new URL(u, page);
      } catch {
        return false;
      }
      if (url.protocol !== 'https:' || !/(^|\.)fuckingfast\.co$/.test(url.hostname)) {
        return false;
      }
      if (!(url.hostname.startsWith('dl.') || url.pathname.startsWith('/dl/'))) {
        return false;
      }
      finish({ url: url.href });
      return true;
    };

    frame.addEventListener('load', () => {
      if (done) {
        return;
      }
      let doc;
      let win;
      try {
        doc = frame.contentDocument;
        win = frame.contentWindow;
      } catch {}
      if (!doc?.body) {
        return finish({ error: T.leftSite, code: 'left' });
      }
      if (doc === armed) {
        return;
      }
      armed = doc;
      clearInterval(clicker);
      clickTimers.splice(0).forEach(clearTimeout); // a new page: the old page's clicks are void
      inFlight = false;

      if (/Just a moment/i.test(doc.title)) {
        return needsYou(T.cfCheck);
      } // Cloudflare check: yours to solve
      working();
      title = clean(doc.title);

      // Old page layout: the link is right in the HTML.
      const old = doc.documentElement.innerHTML.match(/window\.open\(["']([^"']+)["']\)/);
      if (old && take(old[1])) {
        return;
      }

      // Safety net: catch window.open and fetch inside the page.
      try {
        win.open = (u) => {
          take(String(u));
          return null;
        };
        const origFetch = win.fetch.bind(win);
        win.fetch = async (...a) => {
          const r = await origFetch(...a);
          if (!take(r.headers.get('HX-Redirect') || r.headers.get('HX-Location'))) {
            r.clone().text().then((t) => take(t.match(DL_RE)?.[0])).catch(() => {});
          }
          return r;
        };
      } catch {}

      const btn = doc.querySelector('[hx-post$="/go"], a.link-button');
      if (!btn) {
        const txt = doc.body.innerText.replace(/\s+/g, ' ').trim().slice(0, LIMITS.PAGE_TEXT_SAMPLE_LENGTH);
        // A rate-limited request returns a short "rate limited" text page with HTTP 429.
        if (/rate.?limit|too many requests/i.test(txt + ' ' + doc.title)) {
          return finish({ error: T.rateLimited, status: 429 });
        }
        if (/not found|404|deleted|removed/i.test(txt + ' ' + doc.title)) {
          return finish({ error: T.removed, code: 'removed' });
        }
        return finish({ error: T.noButton, code: 'nobutton' });
      }

      // Main path: read the htmx response and cancel the redirect.
      doc.addEventListener('htmx:beforeRequest', () => {
        inFlight = true;
        working();
        onState(T.requesting, 'run');
      }, true);
      doc.addEventListener('htmx:beforeOnLoad', (e) => {
        inFlight = false;
        const xhr = e.detail.xhr;
        const loc = xhr.getResponseHeader('HX-Redirect') || xhr.getResponseHeader('HX-Location')
          || (xhr.responseText || '').match(DL_RE)?.[0];
        if (take(loc)) {
          e.preventDefault();
          return;
        }
        if (xhr.status >= HTTP_STATUS.FIRST_ERROR) {
          e.preventDefault();
          const msg = clean((xhr.responseText || '').replace(/<[^>]+>/g, ' ')).slice(0, LIMITS.ERROR_TEXT_LENGTH);
          // Retry-After is either seconds or an HTTP date.
          const ra = xhr.getResponseHeader('Retry-After');
          const raMs = ra ? (/^\d+$/.test(ra.trim()) ? +ra * MS_PER_SECOND : Date.parse(ra) - Date.now()) : NaN;
          finish({ error: xhr.status === HTTP_STATUS.TOO_MANY_REQUESTS ? T.rateLimited : `HTTP ${xhr.status}${msg ? ` (${msg})` : ''}`, status: xhr.status,
            retryAfter: raMs > 0 ? Math.min(raMs, CFG.retryAfterMax) : 0 });
        }
      }, true);
      // Every way a request can end (error, timeout, abort) frees the next click.
      for (const ev of ['htmx:afterRequest', 'htmx:sendError', 'htmx:timeout', 'htmx:sendAbort']) {
        doc.addEventListener(ev, () => {
          inFlight = false;
        }, true);
      }

      // The page says "first click opens ads, second starts the download", so the
      // second click comes right after. After that, click again only if nothing happened.
      let clicks = 0;
      const click = () => {
        if (done || inFlight) {
          return;
        }
        if (++clicks > CFG.maxClicks) {
          return clearInterval(clicker);
        }
        const retryClicks = clicks - LIMITS.CLICKS_BEFORE_RETRY_LABEL;
        onState(retryClicks <= 0 ? T.checking : T.retrying(retryClicks, CFG.maxClicks - LIMITS.CLICKS_BEFORE_RETRY_LABEL), 'run');
        btn.click();
      };
      clickTimers.push(setTimeout(click, CFG.firstClick), setTimeout(click, CFG.firstClick + CFG.secondClick));
      clicker = setInterval(click, CFG.clickEvery);
    });

    onState(T.opening, 'run');
    frame.src = page.href;
    mount.append(box);
    return { promise, cancel: () => finish({ error: T.stopped, cancelled: true }) };
  }

  // Scroll the part page (only the page inside the frame, never the panel or the host page)
  // so the captcha widget sits in the middle of the frame, whole and visible.
  function centerCaptcha(iframe) {
    try {
      const doc = iframe.contentDocument;
      const el = doc?.querySelector('#ts, .cf-turnstile, iframe[src*="challenges.cloudflare.com"]');
      if (!el) {
        return;
      }
      const box = el.getBoundingClientRect();
      const se = doc.scrollingElement || doc.documentElement;
      const widgetHeight = Math.max(box.height, LIMITS.MIN_CAPTCHA_HEIGHT_PX);
      se.scrollTop += box.top - Math.max(0, (iframe.contentWindow.innerHeight - widgetHeight) / HALVE);
    } catch {}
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
  });
  const DEMO_RATE_LIMITED_PART = 6; // one rate limit, to show the pause
  const DEMO_CAPTCHA_PART = 3; // one part asks for a check, like a real Turnstile challenge
  const DEMO_LINKS = Array.from({ length: 12 }, (_, i) => {
    const n = String(i + 1).padStart(TWO_DIGITS, '0');
    return `https://fuckingfast.co/demo${n}aaaaaa#Example_Game_--_fitgirl-repacks.site_--_.part${n}.rar`;
  });

  // What a part frame shows in the real run: the top of the fuckingfast part page. Built with
  // the DOM and element.style (CSSOM) instead of inline markup, because some hosts' CSP
  // (paste.fitgirl-repacks.site: style-src 'self') drops inline style attributes.
  function drawPartPage(iframe, file) {
    const doc = iframe.contentDocument;
    if (!doc?.body) {
      return;
    }
    const el = (tag, css, text) => {
      const e = doc.createElement(tag);
      e.style.cssText = css;
      if (text) {
        e.textContent = text;
      }
      return e;
    };
    const p = (css, ...kids) => {
      const e = el('p', `text-align:center;${css}`);
      e.append(...kids);
      return e;
    };
    const link = (text, css = '') => el('a', `color:#00e;text-decoration:underline;${css}`, text);
    doc.body.style.cssText = 'margin:8px;padding:6px;font-family:sans-serif;font-size:16px;color:#000;background:#fff';
    const nav = p('margin:0 0 16px');
    ['Index', 'Speed', 'Help', 'Privacy', 'Terms', 'Contact', 'Login'].forEach((l, i) => {
      if (i) {
        nav.append(' | ');
      }
      nav.append(link(l));
    });
    const slot = el('div', 'display:flex;justify-content:center;margin:0 0 16px');
    slot.id = 'ts';
    fill(doc.body,
      el('div', '', ''),
      nav, slot,
      p('font-size:20px;margin:0 0 16px;word-break:break-all', file),
      p('margin:0', link('DOWNLOAD', 'font-size:36px')));
    doc.body.firstChild.append(
      p('font-size:30px;line-height:36px;font-weight:700;margin:4px 0 0', 'FUCKINGFAST'),
      p('margin:0 0 16px', 'Fucking fast file hosting service'));
  }

  // The captcha moment uses the real Cloudflare Turnstile widget, inside the part page like
  // on the real site, with Cloudflare's official test sitekey that always asks for an
  // interaction (developers.cloudflare.com/turnstile/troubleshooting/testing). If it cannot
  // load (blocked, offline, CSP), the demo carries on without it.
  const TS_TEST_SITEKEY = '3x00000000000000000000FF';
  const TS_API = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  function renderTurnstileIn(iframe, onPass) {
    return new Promise((resolve) => {
      const doc = iframe.contentDocument;
      const slot = doc?.getElementById('ts');
      if (!slot) {
        return resolve(false);
      }
      setTimeout(() => resolve(false), TIMING.TURNSTILE_LOAD_TIMEOUT_MS);
      const go = () => {
        try {
          iframe.contentWindow.turnstile.render(slot, { sitekey: TS_TEST_SITEKEY, theme: 'light', size: 'compact', callback: onPass, 'error-callback': onPass });
          CAPTCHA_CENTER_DELAYS_MS.forEach((ms) => setTimeout(() => centerCaptcha(iframe), ms));
          resolve(true);
        } catch {
          resolve(false);
        }
      };
      if (iframe.contentWindow.turnstile?.render) {
        return go();
      }
      const tag = doc.createElement('script');
      tag.src = TS_API;
      tag.onload = () => (iframe.contentWindow.turnstile?.render ? go() : resolve(false));
      tag.onerror = () => resolve(false);
      doc.head.append(tag);
    });
  }

  function demoPart(link, { mount, onState }, seq) {
    const id = new URL(link).pathname.slice(1);
    const timers = [];
    let done = false;
    let resolveP;
    const promise = new Promise((r) => {
      resolveP = r;
    });
    const page = h('iframe', { title: fileNameOf(link), srcdoc: '<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>' });
    page.addEventListener('load', () => drawPartPage(page, fileNameOf(link)), { once: true });
    const frame = partFrame(page, 'demo-frame');
    mount.append(frame);
    const at = (ms, fn) => timers.push(setTimeout(() => {
      if (!done) {
        fn();
      }
    }, ms));
    const finish = (res) => {
      if (done) {
        return;
      }
      done = true;
      timers.forEach(clearTimeout);
      frame.release();
      frame.remove();
      resolveP(res);
    };
    const ready = () => finish({ url: `https://dl.fuckingfast.co/dl/${id}-sample` });
    const jitter = DEMO_TIMING.JITTER_BASE_MS + ((seq * DEMO_TIMING.JITTER_STEP_MS) % DEMO_TIMING.JITTER_SPREAD_MS);
    onState(T.opening, 'run');
    if (seq === DEMO_RATE_LIMITED_PART) {
      at(DEMO_TIMING.RATE_LIMITED_AT_MS, () => finish({ error: T.rateLimited, status: HTTP_STATUS.TOO_MANY_REQUESTS }));
    } else if (seq === DEMO_CAPTCHA_PART) {
      let passed = false;
      const pass = () => {
        if (passed) {
          return;
        }
        passed = true;
        frame.classList.remove('att');
        onState(T.requesting, 'run');
        at(DEMO_TIMING.READY_AFTER_PASS_MS, ready);
      };
      at(DEMO_TIMING.CAPTCHA_CHECKING_AT_MS, () => onState(T.checking, 'run'));
      at(DEMO_TIMING.CAPTCHA_SHOWN_AT_MS, () => {
        frame.classList.add('att');
        onState(T.stuck, 'att');
        renderTurnstileIn(page, pass).then((shown) => {
          if (!shown) {
            at(DEMO_TIMING.CAPTCHA_FALLBACK_PASS_MS, pass);
          }
        });
      });
      at(DEMO_TIMING.CAPTCHA_GIVE_UP_MS, pass);
    } else {
      at(DEMO_TIMING.CHECKING_AT_MS, () => onState(T.checking, 'run'));
      at(DEMO_TIMING.REQUESTING_AT_MS + jitter, () => onState(T.requesting, 'run'));
      at(DEMO_TIMING.READY_AT_MS + jitter, ready);
    }
    return { promise, cancel: () => finish({ error: T.stopped, cancelled: true }) };
  }

  // ========================================================= fuckingfast.co
  // `autostart`: start at once (a list the FitGirl tab confirmed, or the demo). Otherwise
  // the list waits for a click on Start, so a link from anywhere cannot start a run by itself.
  function ffMode(initialLinks = [], { demo = false, autostart = false, waitConfirm = null, capped = 0 } = {}) {
    const ui = createPanel();
    const S = {
      jobs: [], running: false, stopReq: false, closed: false, active: new Set(), times: [], conc: CFG.concurrency,
      prefix: '', game: '', cooldownUntil: 0, backoff: 0, badPages: 0, siteChanged: false,
    };
    const baseTitle = document.title;

    const note = h('div', { class: 'note' });
    const bar = h('i');
    const progress = h('div', { class: 'bar', role: 'progressbar', 'aria-label': 'Digrab', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' }, bar);
    const stats = h('div', { class: 'stats' });
    const frames = h('div', { class: 'frames' });
    const framesBox = h('div', { class: 'framesbox' }, h('div', { class: 'inner' }, h('div', { class: 'hint' }, T.framesHint), frames));
    const showFrames = (open) => {
      framesBox.classList.toggle('open', open);
      framesBox.inert = !open;
      framesBox.setAttribute('aria-hidden', String(!open));
    };
    showFrames(false);
    const list = h('div', { class: 'list' });
    const conc = h('select', { title: T.perTimeTitle, 'aria-label': T.perTimeTitle, onchange: () => {
      S.conc = +conc.value;
    } },
    CONCURRENCY_CHOICES.map((n) => h('option', { value: n, selected: n === CFG.concurrency }, T.perTime(n))));
    const btnStart = h('button', { class: 'btn primary', onclick: () => (S.running ? stop() : start()) }, T.start);
    const btnRetry = h('button', { class: 'btn', hidden: true, onclick: () => start(true) });
    const btnCopy = h('button', { class: 'btn', disabled: true, onclick: async () => {
      btnCopy.textContent = (await copyText(okUrls().join('\n'))) ? T.copied : T.copyFailed;
      setTimeout(refresh, TIMING.LABEL_RESET_MS); // back to the current count, which may have grown meanwhile
    } });
    const btnSave = h('button', { class: 'btn', disabled: true, onclick: () => saveFile(fileBase() + '.txt', exportText()) }, T.save);
    // Two fixed rows: controls, then what to do with the links. The selector is always
    // there, so it anchors the left; Start/Stop/Resume and Retry come and go beside it.
    // Nothing jumps between states, and each row fits the longest Portuguese labels.
    const runView = h('div', { class: 'body flat' },
      note, progress, stats, framesBox, list,
      h('div', { class: 'row' }, conc, btnStart, btnRetry),
      h('div', { class: 'row split' }, btnCopy, btnSave));

    // Input view, used when no list came from the paste page.
    const ta = h('textarea', { placeholder: 'https://fuckingfast.co/…', 'aria-label': T.inputHelp });
    const taInfo = h('span', { class: 'hint' }, T.linksCount(0));
    const btnLoad = h('button', { class: 'btn primary end', disabled: true, onclick: () => {
      setLinks(parseLinks(ta.value).slice(0, MAX_PARTS));
      start();
    } }, T.begin);
    ta.addEventListener('input', () => {
      const n = parseLinks(ta.value).length;
      taInfo.textContent = T.linksCount(n);
      btnLoad.disabled = !n;
    });
    const rv = recentView();
    const inputView = h('div', { class: 'body flat' },
      h('div', { class: 'note' }, T.inputHelp), ta, h('div', { class: 'row' }, taInfo, btnLoad),
      rv.el);

    const okUrls = () => S.jobs.filter((j) => j.url).map((j) => j.url);
    const fileBase = () => safeFileName(S.game || (S.jobs[0]?.file || 'links').replace(/[._-]*part\d+\.rar$/i, '')) + '_links';
    // Plain list of links; failures go at the end as "#" comments that name the file only.
    // No link in them, not even one hidden in a file name: some download managers pick up
    // links from comment lines too.
    const noLinks = (s) => clean(s).replace(/\b[a-z][\w+.-]*:\/\//gi, '').replace(/\b(?:[\w-]+\.)+(?:co|com|net|org|to|io|site)\/\S*/gi, '…');
    const exportText = () => {
      const fails = S.jobs.filter((j) => !j.url);
      return okUrls().join('\n') + (fails.length
        ? '\n\n' + fails.map((j) => `# ${T.failedLine}: ${noLinks(j.file)}: ${noLinks(j.error || T.notProcessed)}`).join('\n') : '') + '\n';
    };

    function setJob(job, kind, text) {
      job.status = kind === 'att' ? 'run' : kind;
      job.dot.className = `dot ${kind === 'pending' ? '' : kind}`;
      job.stEl.textContent = text;
      job.stEl.title = text;
      job.row.classList.toggle('clickable', !!job.url);
      if (job.url && !job.row.hasAttribute('tabindex')) {
        job.row.tabIndex = 0;
        job.row.setAttribute('role', 'button');
      }
      if (kind === 'ok' && !job.flashed) {
        job.flashed = true;
        job.row.classList.add('just-done');
      }
      if (kind === 'att') {
        ui.restore();
      } // a captcha needs you: a minimized panel opens by itself
    }

    function setLinks(links) {
      S.runId = Date.now();
      S.prefix = namePrefix(links.map(fileNameOf));
      S.game = gameName(S.prefix);
      if (S.game) {
        ui.setTitle(S.game);
      }
      S.jobs = links.map((link) => {
        const job = { link, file: fileNameOf(link), status: 'pending', url: null, error: null };
        job.dot = h('span', { class: 'dot' });
        job.nameEl = h('span', { class: 'name', title: job.file }, shortName(job.file, S.prefix));
        job.stEl = h('span', { class: 'st' }, T.queued);
        job.row = h('div', {
          class: 'item',
          onclick: async () => {
            if (job.url) {
              setJob(job, 'ok', (await copyText(job.url)) ? T.linkCopied : T.copyFailed);
            }
          },
          onkeydown: (e) => {
            if (job.url && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              job.row.click();
            }
          },
        }, job.dot, job.nameEl, job.stEl);
        return job;
      });
      fill(list, S.jobs.map((j) => j.row));
      inputView.remove();
      ui.body.append(runView);
      refresh();
    }

    function refresh() {
      const total = S.jobs.length;
      const ok = S.jobs.filter((j) => j.status === 'ok').length;
      const fail = S.jobs.filter((j) => j.status === 'fail').length;
      const left = total - ok - fail;
      const pct = total ? Math.round(((ok + fail) / total) * PERCENT) : 0;
      bar.style.width = `${pct}%`;
      progress.setAttribute('aria-valuenow', String(pct));
      progress.classList.toggle('warn', !!fail && !left); // finished with failures
      const avg = S.times.length ? S.times.reduce((a, b) => a + b, 0) / S.times.length : 0;
      // Parts go in waves of S.conc, so 1 part left still takes a whole part's time.
      const eta = Math.ceil(left / Math.max(1, S.conc)) * avg + Math.max(0, S.cooldownUntil - Date.now());
      fill(stats, [
        h('span', {}, h('b', {}, ok), ` ${T.statOk}`),
        h('span', {}, h('b', {}, fail), ` ${T.statFail}`),
        h('span', {}, h('b', {}, left), ` ${T.statLeft}`),
        S.running && avg && left ? h('span', {}, '~', h('b', {}, fmtTime(eta)), ` ${T.statEta}`) : null,
      ]);
      ui.badge.textContent = `${ok}/${total}`;
      if (!S.closed) {
        document.title = S.running ? `(${ok}/${total}) Digrab` : (ok || fail ? `${fail ? '!' : '✓'} ${ok}/${total} Digrab` : baseTitle);
      }

      btnStart.textContent = S.running ? T.stop : S.started && left ? T.resume : T.start; // the stop note says "Resume"
      btnStart.disabled = S.stopReq && S.running; // stopping: parts are being cancelled
      btnStart.className = `btn ${S.running ? 'danger' : 'primary'}`;
      btnStart.hidden = !S.running && left === 0;
      btnRetry.hidden = S.running || !fail;
      btnRetry.textContent = T.retryFails(fail);
      btnCopy.disabled = btnSave.disabled = !ok;
      btnCopy.textContent = T.copyLinks(ok);
      conc.disabled = S.running;
    }

    // One place decides the running message, so the pause, a hidden tab and the normal
    // message never overwrite each other.
    function runningNote() {
      if (!S.running || S.stopReq) {
        return;
      }
      const left = Math.ceil((S.cooldownUntil - Date.now()) / MS_PER_SECOND);
      if (left > 0) {
        setNote(note, 'warn', T.cooldown(left, S.conc));
      } else if (document.hidden) {
        setNote(note, 'warn', T.background);
      } else {
        setNote(note, '', T.working);
      }
    }

    // Rate limit: when FuckingFast answers HTTP 429, every worker pauses until the
    // cooldown ends, the pause doubles while it keeps happening (or follows Retry-After),
    // and the number of parts at a time is halved. A rate-limited part goes back to the
    // queue instead of failing (until it has been limited CFG.rateRetries times).
    // The pause survives Stop/Resume: resuming never cuts it short.
    let cooldownTimer = 0;
    function cooldownTicker() {
      clearInterval(cooldownTimer);
      const tick = () => {
        if (Date.now() >= S.cooldownUntil || S.stopReq || !S.running) {
          clearInterval(cooldownTimer);
        }
        runningNote();
        refresh(); // the time left includes the pause
      };
      tick();
      cooldownTimer = setInterval(tick, TIMING.COOLDOWN_TICK_MS);
    }
    function coolDown(retryAfter = 0) {
      const now = Date.now();
      if (now < S.cooldownUntil) {
        return;
      } // another part already started this cooldown
      S.backoff = Math.min(S.backoff ? S.backoff * DOUBLE : CFG.backoff429, CFG.backoffMax);
      S.cooldownUntil = now + Math.max(S.backoff, retryAfter);
      if (!S.active.size) {
        showFrames(false);
      } // nothing will run during the pause
      if (S.conc > 1) {
        S.conc = Math.max(1, Math.floor(S.conc / HALVE));
        conc.value = String(S.conc);
      }
      cooldownTicker();
    }

    // Waits for the cooldown and for a free slot (S.conc can drop while running).
    async function waitTurn(job) {
      while (!S.stopReq) {
        const wait = S.cooldownUntil - Date.now();
        if (wait > 0) {
          setJob(job, 'pending', T.wait429(Math.ceil(wait / MS_PER_SECOND)));
          await sleep(Math.min(wait, TIMING.COOLDOWN_TICK_MS));
        } else if (S.active.size >= S.conc) {
          await sleep(TIMING.COOLDOWN_POLL_MS);
        } else {
          return true;
        }
      }
      return false;
    }

    async function runJob(job) {
      job.row.scrollIntoView({ block: 'nearest' });
      let limited = 0;
      for (let attempt = 0; ; attempt++) {
        if (!(await waitTurn(job))) {
          setJob(job, 'pending', T.stopped);
          break;
        }
        const t0 = performance.now();
        const onState = (txt, kind) => setJob(job, kind, txt);
        const demoSequence = S.jobs.indexOf(job) + attempt * LIMITS.SEQUENCE_PER_ATTEMPT;
        const r = demo ? demoPart(job.link, { mount: frames, onState }, demoSequence)
          : resolvePart(job.link, { mount: frames, onState });
        S.active.add(r);
        showFrames(true);
        const res = await r.promise;
        S.active.delete(r);
        // Close a moment later, so the next part starting right away doesn't make it blink.
        if (!S.active.size) {
          if (Date.now() < S.cooldownUntil) {
            showFrames(false);
          } // paused: nothing will start soon
          else {
            setTimeout(() => {
              if (!S.active.size) {
                showFrames(false);
              }
            }, TIMING.FRAMES_CLOSE_DELAY_MS);
          }
        }

        if (res.url) {
          // A link without "#name" gets its name from the part page (only a real part page).
          if (res.title && !job.link.includes('#')) {
            job.file = res.title;
            job.nameEl.textContent = job.nameEl.title = res.title;
          }
          job.url = res.url;
          job.error = null;
          S.times.push(performance.now() - t0);
          S.backoff = 0; // things are flowing again
          S.badPages = 0;
          setJob(job, 'ok', T.ready);
          break;
        }
        job.error = res.error;
        job.code = res.code || null;
        if (res.cancelled) {
          setJob(job, 'pending', T.stopped);
          break;
        }
        if (res.status === HTTP_STATUS.TOO_MANY_REQUESTS && !S.stopReq && ++limited < CFG.rateRetries) {
          coolDown(res.retryAfter);
          continue;
        }
        setJob(job, 'fail', res.error);
        // Several unexpected pages in a row: the site probably changed. Stop instead of
        // burning through the whole list (and looking like a bot doing it).
        if (res.code === 'nobutton' && ++S.badPages >= CFG.siteChangedAfter && !S.stopReq) {
          S.siteChanged = true;
          stop();
        }
        break;
      }
      refresh();
    }

    async function runQueue(queue, n) {
      let next = 0;
      const worker = async () => {
        while (!S.stopReq && next < queue.length) {
          await runJob(queue[next++]);
        }
      };
      await Promise.all(Array.from({ length: Math.min(n, queue.length) }, worker));
    }

    async function start(onlyFailed = false) {
      const queue = S.jobs.filter((j) => (onlyFailed ? j.status === 'fail' : j.status !== 'ok'));
      if (!queue.length || S.running) {
        return;
      }
      queue.forEach((j) => setJob(j, 'pending', T.queued));
      S.running = true;
      S.started = true;
      S.stopReq = false;
      S.siteChanged = false;
      S.badPages = 0;
      const run = S.run = (S.run || 0) + 1;
      refresh();
      if (Date.now() < S.cooldownUntil) {
        cooldownTicker();
      } // still inside a pause from before Stop
      else {
        runningNote();
      }

      await runQueue(queue, S.conc);
      for (let k = 0; k < CFG.retries && !S.stopReq && !onlyFailed; k++) {
        const failed = S.jobs.filter((j) => j.status === 'fail' && j.code !== 'removed'); // a removed file stays removed
        if (!failed.length) {
          break;
        }
        setNote(note, 'warn', T.retryPass(failed.length));
        failed.forEach((j) => setJob(j, 'pending', T.queuedRetry));
        await runQueue(failed, 1);
      }

      S.running = false;
      refresh();
      finished(run);
    }

    function stop() {
      S.stopReq = true;
      S.active.forEach((a) => a.cancel());
      refresh();
      if (S.siteChanged) {
        setNote(note, 'err', T.siteChanged);
      } else {
        setNote(note, 'warn', T.stoppedNote);
      }
    }

    function remember() {
      const links = okUrls();
      if (!links.length || demo) {
        return;
      }
      const entry = { id: S.runId, at: Date.now(), game: S.game || fileBase().replace(/_links$/, '').replace(/_/g, ' '),
        total: S.jobs.length, ok: links.length, links };
      recent.add(entry);
      // Only delivered if the opener really is a FitGirl page (targetOrigin check).
      try {
        if (window.opener) {
          OPENER_ORIGINS.forEach((o) => window.opener.postMessage({ type: 'digrab:run', entry }, o));
        }
      } catch {}
    }

    async function finished(run) {
      remember();
      if (S.stopReq) {
        return;
      }
      const ok = okUrls().length;
      const total = S.jobs.length;
      const fail = total - ok;
      const copied = !demo && ok > 0 && await copyText(okUrls().join('\n'));
      if (S.running || S.run !== run || S.closed) {
        return;
      } // a new run started while copying
      const what = copied ? T.linksCopied(ok) : ok ? T.useButtons : '';
      if (!fail) {
        setNote(note, 'ok', h('b', {}, T.allDone), what);
      } else {
        setNote(note, ok ? 'warn' : 'err', h('b', {}, T.someFailed(ok, total)), what, T.retryHint);
      }
    }

    const guard = (e) => {
      if (S.running) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', guard, { signal: ui.signal });
    ui.onclose = () => {
      if (S.running && !confirm(T.confirmClose)) {
        return false;
      }
      if (S.running) {
        stop();
      }
      S.closed = true;
      clearInterval(cooldownTimer);
      document.title = baseTitle;
    };
    document.addEventListener('visibilitychange', runningNote, { signal: ui.signal });

    if (initialLinks.length) {
      setLinks(initialLinks);
      if (demo) {
        ui.badge.after(h('span', { class: 'badge demo', title: T.demoNote }, T.demoBadge));
      }
      if (autostart) {
        start();
      } else {
        setNote(note, '', T.fromLink(initialLinks.length), capped ? T.capped(capped) : null);
        // The FitGirl tab that opened this one can still confirm the list; then it starts.
        waitConfirm?.then((ok) => {
          if (ok && !S.running && !S.closed && S.jobs.every((j) => j.status === 'pending')) {
            start();
          }
        });
      }
    } else {
      ui.body.append(inputView);
    }
  }

  // The FitGirl tab that opened this one answers for the list it sent (same nonce, checked
  // origins both ways). Only then the run starts by itself.
  function askOpener(nonce, wait = 3000) {
    return new Promise((resolve) => {
      const opener = window.opener;
      if (!opener) {
        return resolve(false);
      }
      const done = (ok) => {
        window.removeEventListener('message', onMsg);
        clearTimeout(t);
        resolve(ok);
      };
      const onMsg = (e) => {
        if (e.source === opener && OPENER_ORIGINS.includes(e.origin) && e.data?.type === 'digrab:go' && e.data.nonce === nonce) {
          done(true);
        }
      };
      const t = setTimeout(() => done(false), wait);
      window.addEventListener('message', onMsg);
      try {
        OPENER_ORIGINS.forEach((o) => opener.postMessage({ type: 'digrab:hello', nonce }, o));
      } catch {
        done(false);
      }
    });
  }

  // ==================================================================== boot
  const host = location.hostname;
  const DEMO = location.hash === '#digrab-demo';
  if (DEMO) {
    history.replaceState(null, '', location.pathname + location.search);
    if (!window.__digrabTestConfig) {
      Object.assign(CFG, { backoff429: 3_000 });
    } // a short pause reads better in a demo
    ffMode(DEMO_LINKS, { demo: true, autostart: true });
    return;
  }
  if (host === 'paste.fitgirl-repacks.site') {
    listMode();
  } else if (host === 'fitgirl-repacks.site' || host === 'www.fitgirl-repacks.site') {
    // Game pages only (one post). The FuckingFast spoiler already holds every part link.
    const posts = document.querySelectorAll('article');
    if (posts.length === 1) {
      const titleEl = posts[0].querySelector('.entry-title');
      listMode({ scope: posts[0], minimized: IS_USERSCRIPT, title: titleEl ? titleEl.textContent.trim() : '' });
    } else if (!IS_USERSCRIPT) {
      const ui = createPanel();
      ui.body.append(h('div', { class: 'note warn' }, T.wrongSite));
    }
  } else if (host === 'fuckingfast.co') {
    let links = [];
    let nonce = '';
    let hadList = false;
    let capped = 0;
    if (location.hash.startsWith('#' + HASH_KEY)) {
      hadList = true;
      try {
        const data = JSON.parse(decodeURIComponent(location.hash.slice(HASH_KEY.length + 1)));
        nonce = typeof data?.nonce === 'string' ? data.nonce.slice(0, LIMITS.NONCE_MAX_LENGTH) : '';
        // Only fuckingfast part pages (parseLinks), and a sane number of them, whoever made the link.
        const all = parseLinks(Array.isArray(data) ? data : data?.links);
        if (all.length > MAX_PARTS) {
          capped = MAX_PARTS;
        }
        links = all.slice(0, MAX_PARTS);
      } catch {}
      history.replaceState(null, '', location.pathname + location.search); // a reload won't start over
    }
    if (hadList && !links.length) {
      // Say so, instead of a silent pill while the FitGirl tab says the run started.
      const ui = createPanel();
      ui.body.append(h('div', { class: 'note warn', role: 'status' }, T.noValidLinks));
    } else if (links.length || !IS_USERSCRIPT) {
      ffMode(links, { waitConfirm: nonce ? askOpener(nonce) : null, capped });
    } else {
      // Userscript on a regular fuckingfast page: only a small button.
      const pillHost = h('div');
      const root = pillHost.attachShadow({ mode: 'open' });
      const open = () => {
        pillHost.remove();
        ffMode();
      };
      applyCss(root);
      root.append(h('button', { class: 'pill', onclick: open }, 'Digrab'));
      document.body.append(pillHost);
      window.__digrab = { show: open };
    }
  } else {
    const ui = createPanel();
    ui.body.append(h('div', { class: 'note warn' }, T.wrongSite));
  }
})();
