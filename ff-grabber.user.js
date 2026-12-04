// ==UserScript==
// @name              FF Grabber
// @name:pt-BR        FF Grabber
// @namespace         https://github.com/paodelonga/ff-grabber
// @version           2.4.0
// @description       Gets the direct download links (dl.fuckingfast.co) for the parts listed on a FitGirl game page or paste.
// @description:pt-BR Pega os links diretos de download (dl.fuckingfast.co) das parts listadas na página do jogo ou na paste da FitGirl.
// @author            paodelonga
// @license           MIT
// @homepageURL       https://github.com/paodelonga/ff-grabber
// @supportURL        https://github.com/paodelonga/ff-grabber/issues
// @updateURL         https://raw.githubusercontent.com/paodelonga/ff-grabber/main/ff-grabber.user.js
// @downloadURL       https://raw.githubusercontent.com/paodelonga/ff-grabber/main/ff-grabber.user.js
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
 * FF Grabber
 * https://github.com/paodelonga/ff-grabber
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
(function ffGrabber() {
  'use strict';
  if (window.top !== window) return;
  if (window.__ffGrabber) return window.__ffGrabber.show();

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
    rateRetries: 8,         // times one part may hit the rate limit before it counts as failed
  };
  // Tests shorten the waits through this hook; nothing sets it in normal use.
  if (window.__ffgrabTestConfig) Object.assign(CFG, window.__ffgrabTestConfig);
  const HASH_KEY = 'ffgrab=';
  const FF_RE = /https?:\/\/(?:www\.)?fuckingfast\.co\/[^\s"'<>\])]+/gi;
  const DL_RE = /https:\/\/dl\.fuckingfast\.co\/[^\s"'<>\\]+/;
  const IS_USERSCRIPT = typeof GM_info !== 'undefined' || typeof GM !== 'undefined';
  const SOURCE = `(${ffGrabber.toString()})();`;

  // ------------------------------------------------------------------- i18n
  const STRINGS = {
    pt: {
      minimize: 'Minimizar', close: 'Fechar',
      reading: 'Procurando os links...',
      noLinks: 'Nenhum link do fuckingfast.co nesta página.',
      found: (n) => `${n} partes do FuckingFast. Marque as que você quer baixar.`,
      filter: 'Filtrar (ex.: part0, optional)',
      all: 'Todas', none: 'Nenhuma',
      go: (n) => `Obter links diretos (${n})`,
      goNone: 'Marque pelo menos uma parte',
      popupBlocked: 'O navegador bloqueou a nova aba. ',
      openHere: 'Abra ela aqui',
      openedUS: (n) => `A aba do FuckingFast já está aberta e processando ${n} partes, acompanhe por ela.`,
      consoleStep: 'Na nova aba aperte: F12, aba Console, Ctrl+V e Enter. ',
      scriptCopied: 'O script já foi copiado para a área de transferência, basta colar. ',
      scriptNotCopied: 'Não consegui copiar o Script, use o botão abaixo. ',
      allowPasting: 'Na primeira vez o navegador pede para digitar "allow pasting" e dar Enter.',
      copyScript: 'Copiar script', copied: 'Copiado', copyFailed: 'Falhou',
      shiftTip: 'Arraste para marcar várias. Shift+clique marca um intervalo.',
      copyList: 'Copiar lista de partes',
      wrongSite: 'Abra a página de um jogo da FitGirl, uma paste da FitGirl ou uma página do fuckingfast.co.',
      history: 'Recentes',
      historyEmpty: 'Os links que você obtiver aparecem aqui.',
      historyNote: 'Links antigos podem parar de funcionar; se isso acontecer, rode de novo.',
      historyItem: (ok, total) => `${ok} de ${total} links`,
      clearHistory: 'Limpar', copyShort: 'Copiar',
      inputHelp: 'Cole os links do fuckingfast.co, um por linha (o texto inteiro da paste também serve).',
      linksCount: (n) => `${n} link${n === 1 ? '' : 's'}`,
      begin: 'Começar',
      queued: 'Na fila', queuedRetry: 'Na fila (nova tentativa)',
      opening: 'Abrindo', checking: 'Verificando',
      retrying: (a, b) => `Nova tentativa (${a}/${b})`,
      requesting: 'Obtendo o link', ready: 'Pronta', stopped: 'Parada',
      timeout: 'Tempo esgotado',
      leftSite: 'A página saiu do fuckingfast',
      removed: 'Arquivo removido',
      noButton: 'Botão de download não encontrado',
      cfCheck: 'Cloudflare: clique no quadro',
      stuck: 'Travou, veja se tem algum Captcha no quadro',
      wait429: (s) => `Pausa: ${s}s`,
      rateLimited: 'O FuckingFast limitou as requisições (HTTP 429)',
      cooldown: (s, n) => `O FuckingFast limitou as requisições. Aguardando ${s}s para continuar com ${n} parte${n === 1 ? '' : 's'} por vez.`,
      runDone: (ok, total) => `Links prontos: ${ok} de ${total}. `,
      demoBadge: 'Demo',
      demoNote: 'Modo demonstração: links de exemplo, nenhuma página de parte é aberta e nada é baixado. O captcha é o widget real da Cloudflare com a chave de teste oficial.',
      framesHint: 'Se aparecer um Captcha aqui, clique nele.',
      perTime: (n) => `${n} parte${n === 1 ? '' : 's'} por vez`,
      perTimeTitle: 'Quantas partes ao mesmo tempo',
      statOk: 'prontas', statFail: 'falhas', statLeft: 'restantes', statEta: 'faltando',
      start: 'Iniciar', stop: 'Parar', resume: 'Continuar',
      retryFails: (n) => `Tentar de novo (${n})`,
      copyLinks: (n) => `Copiar ${n} link${n === 1 ? '' : 's'}`,
      save: 'Salvar .txt',
      working: 'Processando. Deixe esta aba aberta (o painel pode ser minimizado). Quadro roxo precisa de um clique seu.',
      background: 'A aba está em segundo plano e o navegador pode ficar um pouco lento.',
      retryPass: (n) => `Tentando de novo ${n} parte${n === 1 ? '' : 's'}, uma de cada vez.`,
      stoppedNote: 'Parado. "Continuar" retoma de onde parou.',
      allDone: 'Terminou. ',
      someFailed: (ok, total) => `${ok} de ${total} prontas. `,
      linksCopied: (n) => `${n} link${n === 1 ? '' : 's'} copiado${n === 1 ? '' : 's'}, agora é só colar no seu gerenciador de downloads :)`,
      useButtons: 'Use "Copiar" ou "Salvar .txt" para pegar os links.',
      retryHint: ' As partes que falharam podem ser tentadas de novo pelo botão.',
      confirmClose: 'O FF Grabber ainda está rodando. Parar e fechar?',
      linkCopied: 'Link copiado',
      failedLine: 'FALHOU', notProcessed: 'não processada',
    },
    en: {
      minimize: 'Minimize', close: 'Close',
      reading: 'Looking for links...',
      noLinks: 'No fuckingfast.co links on this page.',
      found: (n) => `${n} FuckingFast parts. Tick the ones you want.`,
      filter: 'Filter (e.g. part0, optional)',
      all: 'All', none: 'None',
      go: (n) => `Get direct links (${n})`,
      goNone: 'Tick at least one part',
      popupBlocked: 'The browser blocked the new tab. ',
      openHere: 'Open it here',
      openedUS: (n) => `The fuckingfast tab is open and working on ${n} parts. Follow it there.`,
      consoleStep: 'In the new tab: F12, Console tab, Ctrl+V, Enter. ',
      scriptCopied: 'The script is already in your clipboard. ',
      scriptNotCopied: 'Could not copy the script, use the button below. ',
      allowPasting: 'The first time, the browser asks you to type "allow pasting".',
      copyScript: 'Copy script', copied: 'Copied', copyFailed: 'Failed',
      shiftTip: 'Drag to tick several. Shift+click ticks a range.',
      copyList: 'Copy part list',
      wrongSite: 'Open a FitGirl game page, a FitGirl paste or a fuckingfast.co page.',
      history: 'Recent',
      historyEmpty: 'Links you grab show up here.',
      historyNote: 'Old links may stop working; if so, run it again.',
      historyItem: (ok, total) => `${ok} of ${total} links`,
      clearHistory: 'Clear', copyShort: 'Copy',
      inputHelp: 'Paste the fuckingfast.co links, one per line (the whole paste text works too).',
      linksCount: (n) => `${n} link${n === 1 ? '' : 's'}`,
      begin: 'Start',
      queued: 'Queued', queuedRetry: 'Queued (retry)',
      opening: 'Opening', checking: 'Checking',
      retrying: (a, b) => `Retrying (${a}/${b})`,
      requesting: 'Asking for the link', ready: 'Done', stopped: 'Stopped',
      timeout: 'Timed out',
      leftSite: 'The page left fuckingfast',
      removed: 'File removed',
      noButton: 'Download button not found',
      cfCheck: 'Cloudflare: click the frame',
      stuck: 'Stuck, check the frame for a captcha',
      wait429: (s) => `Paused: ${s}s`,
      rateLimited: 'FuckingFast is rate limiting (HTTP 429)',
      cooldown: (s, n) => `FuckingFast is rate limiting. Waiting ${s}s, then continuing with ${n} part${n === 1 ? '' : 's'} at a time.`,
      runDone: (ok, total) => `Links ready: ${ok} of ${total}. `,
      demoBadge: 'Demo',
      demoNote: 'Demo mode: sample links, no part page is opened and nothing is downloaded. The captcha is the real Cloudflare widget with its official test key.',
      framesHint: 'If a captcha shows up here, click it.',
      perTime: (n) => `${n} part${n === 1 ? '' : 's'} at a time`,
      perTimeTitle: 'How many parts at the same time',
      statOk: 'done', statFail: 'failed', statLeft: 'left', statEta: 'remaining',
      start: 'Start', stop: 'Stop', resume: 'Resume',
      retryFails: (n) => `Retry failed (${n})`,
      copyLinks: (n) => `Copy ${n} link${n === 1 ? '' : 's'}`,
      save: 'Save .txt',
      working: 'Working. Keep this tab open (you can minimize the panel). A purple frame needs a click from you.',
      background: 'This tab is in the background and the browser may slow it down.',
      retryPass: (n) => `Retrying ${n} part${n === 1 ? '' : 's'}, one at a time.`,
      stoppedNote: 'Stopped. "Resume" picks up where it left off.',
      allDone: 'Finished. ',
      someFailed: (ok, total) => `${ok} of ${total} done. `,
      linksCopied: (n) => `${n} link${n === 1 ? '' : 's'} copied, paste ${n === 1 ? 'it' : 'them'} into your download manager.`,
      useButtons: 'Use "Copy" or "Save .txt" to get the links.',
      retryHint: ' Failed parts can be retried with the button.',
      confirmClose: 'FF Grabber is still running. Stop and close?',
      linkCopied: 'Link copied',
      failedLine: 'FAILED', notProcessed: 'not processed',
    },
  };
  const T = STRINGS[/^pt/i.test(navigator.language || '') ? 'pt' : 'en'];

  // ------------------------------------------------------------------ utils
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const parseLinks = (input) => {
    const text = Array.isArray(input) ? input.join('\n') : String(input ?? '');
    return [...new Set((text.match(FF_RE) || []).map((u) => u.replace(/[).,;\]]+$/, '')))];
  };

  const fileNameOf = (u) => {
    const raw = u.includes('#') ? u.split('#').pop() : u.split('/').pop();
    try { return decodeURIComponent(raw); } catch { return raw; }
  };

  // Common prefix of the file names, so the list shows just "part01.rar".
  // Optional files (fg-optional-*.bin) don't share it, so the parts decide when present.
  const namePrefix = (all) => {
    const parts = all.filter((n) => /\.part\d+\.rar$/i.test(n));
    const names = parts.length >= 2 ? parts : all;
    if (names.length < 2) return '';
    let p = names[0];
    for (const s of names) while (p && !s.startsWith(p)) p = p.slice(0, -1);
    p = p.replace(/[^._\-\s]*$/, '');
    return p.length >= 8 ? p : '';
  };
  const shortName = (name, prefix) => (prefix && name.startsWith(prefix) && name.slice(prefix.length)) || name;
  const gameName = (prefix) => prefix
    .replace(/fitgirl-repacks\.site/i, '').replace(/[_.]+/g, ' ').replace(/(\s*-+\s*)+$/, '').trim();

  const fmtTime = (ms) => {
    const s = Math.max(0, Math.round(ms / 1000));
    return s < 60 ? `${s}s` : `${Math.floor(s / 60)}min ${String(s % 60).padStart(2, '0')}s`;
  };

  const waitFor = async (fn, timeout, every = 300) => {
    const end = Date.now() + timeout;
    for (;;) {
      const v = fn();
      if (v || Date.now() > end) return v;
      await sleep(every);
    }
  };

  // Recent runs, kept in this browser only (fuckingfast.co storage). Storage can be
  // blocked or empty (private windows), so every access is guarded.
  const HISTORY_KEY = 'ffgrab:history';
  const HISTORY_MAX = 15;
  const recent = {
    list() {
      try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch { return []; }
    },
    add(entry) {
      try {
        const all = [entry, ...this.list().filter((e) => e.id !== entry.id)].slice(0, HISTORY_MAX);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(all));
      } catch {}
    },
    clear() { try { localStorage.removeItem(HISTORY_KEY); } catch {} },
  };
  const fmtDate = (ts) => {
    try { return new Date(ts).toLocaleString(navigator.language, { dateStyle: 'short', timeStyle: 'short' }); } catch { return ''; }
  };

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch {}
    try { // fallback for Firefox without focus / older browsers
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch { return false; }
  }

  function saveFile(name, text) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  // h('div', { class: 'x', onclick }, 'text', child)
  function h(tag, attrs = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k in el) el[k] = v;
      else el.setAttribute(k, v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : String(c));
    return el;
  }

  // replaceChildren() turns null/false into the text "null"/"false"; this skips them.
  const fill = (el, ...kids) => el.replaceChildren(...kids.flat().filter((k) => k != null && k !== false));

  // ---------------------------------------------------------------------- UI
  const CSS = `
    :host { all: initial; }
    * { box-sizing: border-box; }
    .panel { position: fixed; top: 16px; right: 16px; z-index: 2147483647; width: 420px;
      max-width: calc(100vw - 32px); max-height: calc(100vh - 32px); display: flex; flex-direction: column;
      background: #15171c; color: #e7e9ee; font: 13px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif;
      border: 1px solid #2c313a; border-radius: 12px; box-shadow: 0 16px 48px rgba(0,0,0,.55); overflow: hidden; }
    .head { display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-bottom: 1px solid #2c313a;
      font-weight: 600; user-select: none; }
    .head .title { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .head .sp { flex: 1; }
    .badge { font-weight: 500; font-size: 11px; color: #9aa3b2; background: #222730; padding: 1px 8px; border-radius: 99px; white-space: nowrap; }
    .badge:empty { display: none; }
    .iconbtn { background: none; border: 0; color: #9aa3b2; cursor: pointer; font-size: 16px; line-height: 1;
      padding: 4px 7px; border-radius: 6px; }
    .iconbtn:hover { background: #222730; color: #fff; }
    .body { padding: 12px; overflow: auto; display: flex; flex-direction: column; gap: 10px; }
    .body.flat { padding: 0; overflow: visible; }
    .panel.min .body { display: none; }
    .panel.min { width: auto; }
    .btn { font: inherit; font-weight: 500; border: 1px solid #2c313a; background: #1e222a; color: #e7e9ee;
      padding: 7px 12px; border-radius: 8px; cursor: pointer; }
    .btn:hover:not(:disabled) { background: #262b35; }
    .btn:disabled { opacity: .45; cursor: default; }
    .btn.primary { background: #2563eb; border-color: #2563eb; color: #fff; } /* 5.2:1 with white text */
    .btn.primary:hover:not(:disabled) { background: #1d4ed8; }
    .btn.danger { background: #3a1d1d; border-color: #5b2a2a; color: #ffc9c9; }
    .btn.big { width: 100%; padding: 10px; font-size: 14px; }
    .btn[hidden] { display: none; }
    :is(button, input, select, textarea, summary, [tabindex]):focus-visible { outline: 2px solid #93c5fd; outline-offset: 2px; }
    .row { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
    .row .sp { flex: 1; }
    .note { background: #1e2430; border-radius: 8px; padding: 8px 10px; color: #c9d1e0; font-size: 12px; }
    .note:empty { display: none; }
    .note.ok { background: #13281b; color: #b8f0c9; }
    .note.warn { background: #33270f; color: #fcd9a0; }
    .note.err { background: #331616; color: #ffc9c9; }
    .note b { color: #fff; }
    .bar { height: 6px; background: #2c313a; border-radius: 3px; overflow: hidden; }
    .bar > i { display: block; height: 100%; width: 0; background: #22c55e; transition: width .3s; }
    .stats { font-size: 12px; color: #9aa3b2; display: flex; gap: 10px; flex-wrap: wrap; }
    .stats b { color: #e7e9ee; font-weight: 600; }
    .list { border: 1px solid #2c313a; border-radius: 8px; max-height: 300px; overflow: auto; }
    .item { display: flex; gap: 8px; align-items: center; padding: 5px 8px; border-bottom: 1px solid #1f232a; font-size: 12px; }
    .item:last-child { border-bottom: 0; }
    .item.clickable { cursor: pointer; }
    .item.clickable:hover { background: #1c2028; }
    .item.hide { display: none; }
    label.item { user-select: none; }
    .list.dragging label.item { cursor: grabbing; }
    .hist { display: flex; flex-direction: column; gap: 6px; }
    .hist-head { display: flex; align-items: center; gap: 8px; font-weight: 600; }
    .hist-head .sp { flex: 1; }
    .hist .item { gap: 10px; }
    .hist .stack { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .hist .meta { color: #9aa3b2; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .btn.sm { padding: 3px 9px; font-size: 12px; }
    details.recent > summary { cursor: pointer; font-weight: 600; color: #c9d1e0; padding: 2px 0; }
    details.recent[open] > summary { margin-bottom: 6px; }
    .item input { margin: 0; accent-color: #3b82f6; }
    .name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .st { color: #9aa3b2; font-size: 11px; white-space: nowrap; max-width: 50%; overflow: hidden; text-overflow: ellipsis; }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: #6b7280; flex: none; }
    .dot.run { background: #f59e0b; animation: pulse 1s infinite; }
    .dot.ok { background: #22c55e; }
    .dot.fail { background: #ef4444; }
    .dot.att { background: #a855f7; animation: pulse .6s infinite; }
    @keyframes pulse { 50% { opacity: .35; } }
    /* Motion: one easing everywhere, entrance only, no bounce, no blur. */
    :host { --ease: cubic-bezier(0.22, 1, 0.36, 1); }
    @keyframes ff-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
    @keyframes ff-note { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
    @keyframes ff-done { from { background: rgba(34, 197, 94, .18); } to { background: transparent; } }
    .panel { animation: ff-in .8s var(--ease) both; }
    .note.pop { animation: ff-note .4s var(--ease) both; }
    .item.just-done { animation: ff-done .9s var(--ease); }
    .btn, .iconbtn, .pill { transition: transform .25s var(--ease), background-color .25s var(--ease), opacity .25s var(--ease); }
    .btn:hover:not(:disabled), .pill:hover { transform: scale(1.01); }
    .btn:active:not(:disabled), .pill:active { transform: scale(.99); }
    .dot { transition: background-color .3s var(--ease); }
    .frames iframe, .frames .demo-frame { transition: height .3s var(--ease), outline-color .3s var(--ease); }
    .badge.demo { color: #c4b5fd; background: #2a2140; cursor: help; }
    details.recent[open] .hist { animation: ff-note .4s var(--ease) both; }
    /* Demo frames: same box as a real part frame, the part page drawn in an iframe,
       and the Turnstile widget placed over it when the "captcha" moment comes. */
    .demo-frame { position: relative; width: 300px; height: 110px; flex: none; border-radius: 6px; overflow: hidden; }
    .frames .demo-frame iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 1px solid #2c313a; border-radius: 6px; background: #fff; }
    .demo-frame.att { outline: 2px solid #a855f7; height: 300px; }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation: none !important; transition: none !important; }
    }
    /* The frames area opens and closes smoothly instead of making the panel jump. */
    .framesbox { display: grid; grid-template-rows: 0fr; opacity: 0; margin-bottom: -10px;
      transition: grid-template-rows .35s var(--ease), opacity .35s var(--ease), margin-bottom .35s var(--ease); }
    .framesbox.open { grid-template-rows: 1fr; opacity: 1; margin-bottom: 0; }
    .framesbox > .inner { min-height: 0; overflow: hidden; display: flex; flex-direction: column; gap: 6px; }
    .hint { font-size: 11px; color: #9aa3b2; }
    .frames { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; min-height: 114px; } /* keeps its height while frames come and go */
    .frames iframe { width: 300px; height: 110px; border: 1px solid #2c313a; border-radius: 6px; background: #fff; flex: none; }
    .frames iframe.att { outline: 2px solid #a855f7; height: 300px; } /* room for a full captcha */
    input[type=text], textarea, select { font: inherit; color: #e7e9ee; background: #0f1115; border: 1px solid #677080;
      border-radius: 8px; padding: 6px 8px; }
    textarea { width: 100%; min-height: 140px; resize: vertical; font: 12px/1.4 ui-monospace, monospace; }
    input[type=text] { flex: 1; min-width: 120px; }
    a { color: #7fb0ff; }
    .pill { position: fixed; right: 16px; bottom: 16px; z-index: 2147483647; font: 600 13px system-ui, sans-serif;
      background: #15171c; color: #e7e9ee; border: 1px solid #2c313a; border-radius: 99px; padding: 8px 14px;
      cursor: pointer; box-shadow: 0 8px 24px rgba(0,0,0,.45); }
    .pill:hover { background: #1e222a; }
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
    const host = h('div', { id: 'ff-grabber' });
    const root = host.attachShadow({ mode: 'open' });
    const body = h('div', { class: 'body' });
    const badge = h('span', { class: 'badge' });
    const title = h('span', { class: 'title' }, 'FF Grabber');
    const api = {
      body, badge, onclose: null,
      setTitle(t) { title.textContent = t; title.title = t; },
      minimize() { panel.classList.add('min'); },
      close() { if (api.onclose?.() === false) return; host.remove(); delete window.__ffGrabber; },
      show() { panel.classList.remove('min'); if (!host.isConnected) document.body.append(host); },
    };
    const panel = h('div', { class: 'panel', role: 'region', 'aria-label': 'FF Grabber' },
      h('div', { class: 'head', ondblclick: () => panel.classList.toggle('min') },
        title, badge, h('span', { class: 'sp' }),
        h('button', { class: 'iconbtn', title: T.minimize, onclick: () => panel.classList.toggle('min') }, '–'),
        h('button', { class: 'iconbtn', title: T.close, onclick: () => api.close() }, '×')),
      body);
    applyCss(root);
    root.append(panel);
    document.body.append(host);
    window.__ffGrabber = api;
    return api;
  }

  // Replace the content and style of a message box. No innerHTML anywhere.
  const setNote = (el, kind, ...content) => {
    const changed = el.dataset.kind !== (kind || '');
    el.dataset.kind = kind || '';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', changed ? 'polite' : 'off'); // announce new messages, not every countdown tick
    fill(el, ...content);
    if (!changed) return; // same kind (e.g. a countdown tick): update the text, no animation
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
    if (!e || typeof e !== 'object' || !Array.isArray(e.links)) return null;
    const links = e.links.filter((l) => typeof l === 'string' && DL_HOST_RE.test(l)).slice(0, 2000);
    if (!links.length) return null;
    return { id: Number(e.id) || Date.now(), at: Number(e.at) || Date.now(), game: String(e.game || '').slice(0, 200),
      total: Number(e.total) || links.length, ok: links.length, links };
  };

  function recentView({ heading = true } = {}) {
    const el = h('div', { class: 'hist' });
    const render = () => {
      const all = recent.list();
      const clear = h('button', { class: 'btn sm', onclick: () => { recent.clear(); render(); } }, T.clearHistory);
      const rows = all.map((e) => {
        const copyBtn = h('button', {
          class: 'btn sm',
          onclick: async () => { copyBtn.textContent = (await copyText(e.links.join('\n'))) ? T.copied : T.copyFailed; },
        }, T.copyShort);
        const saveBtn = h('button', {
          class: 'btn sm',
          onclick: () => saveFile(`${(e.game || 'links').replace(/[^\w.-]+/g, '_').slice(0, 80)}_links.txt`, e.links.join('\n') + '\n'),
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
    const ui = createPanel();
    if (minimized) ui.minimize();
    const note = h('div', { class: 'note' }, T.reading);
    ui.body.append(note);

    // PrivateBin decrypts the paste after load, so wait for the links to appear.
    const collect = () => parseLinks([...scope.querySelectorAll('a[href*="fuckingfast.co"]')].map((a) => a.href));
    const links = await waitFor(() => { const l = collect(); return l.length ? l : null; }, 20_000);
    if (!links) { if (minimized) return ui.close(); return setNote(note, 'warn', T.noLinks); }

    const items = links.map((link) => ({ link, file: fileNameOf(link), checked: true }));
    const prefix = namePrefix(items.map((i) => i.file));
    const game = title || gameName(prefix);
    if (game) ui.setTitle(game);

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
    const setAll = (v) => { visible().forEach((i) => { i.checked = i.box.checked = v; }); update(); };

    // Mouse on any part of a row (box or name): click toggles, drag ticks/unticks every
    // row it passes (the first row decides which), Shift+click applies a range.
    // The mouse path sets the state itself and swallows the click that follows, because
    // the click a <label> forwards to its box can lose the Shift key in some browsers.
    // Touch and keyboard keep the native checkbox behaviour.
    let drag = null;
    let swallowClick = false;
    const sync = () => { items.forEach((x) => { x.checked = x.box.checked; }); update(); };
    window.addEventListener('pointerup', () => {
      drag = null;
      list.classList.remove('dragging');
      setTimeout(() => { swallowClick = false; }, 0); // the click (if any) fires before this
    });

    items.forEach((it, idx) => {
      it.box = h('input', { type: 'checkbox', checked: true });
      it.row = h('label', { class: 'item clickable', title: it.file },
        it.box, h('span', { class: 'name' }, shortName(it.file, prefix)));
      it.row.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || e.pointerType === 'touch') return;
        e.preventDefault();
        swallowClick = true;
        const value = !it.box.checked;
        if (e.shiftKey && last >= 0) {
          const [a, b] = [Math.min(last, idx), Math.max(last, idx)];
          for (let k = a; k <= b; k++) if (!items[k].row.classList.contains('hide')) items[k].box.checked = value;
        } else {
          it.box.checked = value;
          drag = { value };
          list.classList.add('dragging');
        }
        last = idx;
        sync();
      });
      it.row.addEventListener('pointerenter', () => {
        if (!drag || it.box.checked === drag.value) return;
        it.box.checked = drag.value;
        sync();
      });
      it.row.addEventListener('click', (e) => {
        if (swallowClick) e.preventDefault(); // stops the label from toggling the box again
      });
      it.box.addEventListener('click', (e) => {
        if (swallowClick) { e.preventDefault(); return; }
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
      const sel = items.filter((i) => i.checked).map((i) => i.link);
      const target = new URL(sel[0]);
      target.hash = HASH_KEY + encodeURIComponent(JSON.stringify(sel));

      // Console mode: copy the script before opening the tab, since the new tab takes focus.
      const copied = IS_USERSCRIPT ? false : await copyText(SOURCE);
      const tab = window.open(target.href, '_blank');

      if (!tab) {
        setNote(help, 'warn', T.popupBlocked, h('a', { href: target.href, target: '_blank' }, T.openHere));
      } else if (IS_USERSCRIPT) {
        setNote(help, 'ok', T.openedUS(sel.length));
      } else {
        const again = h('button', { class: 'btn', onclick: async () => { again.textContent = (await copyText(SOURCE)) ? T.copied : T.copyFailed; } }, T.copyScript);
        setNote(help, copied ? 'ok' : 'warn',
          h('b', {}, T.consoleStep), copied ? T.scriptCopied : T.scriptNotCopied, T.allowPasting,
          h('div', { class: 'row', style: 'margin-top:6px' }, again));
      }
    });

    const copyList = h('button', {
      class: 'btn',
      onclick: async () => {
        const ok = await copyText(items.filter((i) => i.checked).map((i) => i.link).join('\n'));
        copyList.textContent = ok ? T.copied : T.copyFailed;
        setTimeout(() => { copyList.textContent = T.copyList; }, 1500);
      },
    }, T.copyList);

    // Recent (collapsed), filled by the runs the fuckingfast tab sends back.
    const rv = recentView({ heading: false });
    const recentBox = h('details', { class: 'recent' }, h('summary', {}, T.history), rv.el);
    window.addEventListener('message', (e) => {
      if (e.origin !== 'https://fuckingfast.co' || e.data?.type !== 'ffgrab:run') return;
      const entry = cleanEntry(e.data.entry);
      if (!entry) return;
      recent.add(entry);
      rv.render();
      recentBox.open = true;
      const copyRun = h('button', {
        class: 'btn sm',
        onclick: async () => { copyRun.textContent = (await copyText(entry.links.join('\n'))) ? T.copied : T.copyFailed; },
      }, T.copyLinks(entry.ok));
      setNote(help, 'ok', h('b', {}, T.runDone(entry.ok, entry.total)), copyRun);
    });

    setNote(note, '', T.found(links.length));
    ui.body.append(
      h('div', { class: 'row' }, filter,
        h('button', { class: 'btn', onclick: () => setAll(true) }, T.all),
        h('button', { class: 'btn', onclick: () => setAll(false) }, T.none)),
      list, go, help,
      h('div', { class: 'row' }, h('span', { class: 'hint' }, T.shiftTip), h('span', { class: 'sp' }), copyList),
      recentBox);
    update();
  }

  // ============================================================ one part
  function resolvePart(link, { mount, onState }) {
    const page = new URL(link);
    page.hash = '';
    const frame = h('iframe', { title: fileNameOf(link) });
    let done = false, armed = null, title = '', clicker = 0;
    let resolveP;
    const promise = new Promise((r) => { resolveP = r; });

    const timer = setTimeout(() => finish({ error: T.timeout }), CFG.timeout);
    const attn = setTimeout(() => {
      if (done) return;
      frame.classList.add('att');
      frame.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      onState(T.stuck, 'att');
    }, CFG.attentionAfter);

    function finish(res) {
      if (done) return;
      done = true;
      clearInterval(clicker); clearTimeout(timer); clearTimeout(attn);
      try { frame.src = 'about:blank'; } catch {}
      frame.remove();
      resolveP({ title, ...res });
    }

    // Only accept a fuckingfast download URL. The first click on the page opens
    // an ad through window.open; those URLs are ignored and the popup never opens.
    const take = (u) => {
      if (!u) return false;
      let url;
      try { url = new URL(u, page); } catch { return false; }
      if (url.protocol !== 'https:' || !/(^|\.)fuckingfast\.co$/.test(url.hostname)) return false;
      if (!(url.hostname.startsWith('dl.') || url.pathname.startsWith('/dl/'))) return false;
      finish({ url: url.href });
      return true;
    };

    frame.addEventListener('load', () => {
      if (done) return;
      let doc, win;
      try { doc = frame.contentDocument; win = frame.contentWindow; } catch {}
      if (!doc?.body) return finish({ error: T.leftSite });
      if (doc === armed) return;
      armed = doc;
      clearInterval(clicker);

      if (/Just a moment/i.test(doc.title)) {
        frame.classList.add('att');
        return onState(T.cfCheck, 'att');
      }
      frame.classList.remove('att');
      title = doc.title.trim();

      // Old page layout: the link is right in the HTML.
      const old = doc.documentElement.innerHTML.match(/window\.open\(["']([^"']+)["']\)/);
      if (old && take(old[1])) return;

      // Safety net: catch window.open and fetch inside the page.
      try {
        win.open = (u) => { take(String(u)); return null; };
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
        const txt = doc.body.innerText.replace(/\s+/g, ' ').trim().slice(0, 80);
        // A rate-limited request returns a short "rate limited" text page with HTTP 429.
        if (/rate.?limit|too many requests/i.test(txt + ' ' + doc.title)) return finish({ error: T.rateLimited, status: 429 });
        return finish({ error: /not found|404|deleted|removed/i.test(txt) ? T.removed : T.noButton });
      }

      // Main path: read the htmx response and cancel the redirect.
      let inFlight = false;
      doc.addEventListener('htmx:beforeRequest', () => { inFlight = true; onState(T.requesting, 'run'); }, true);
      doc.addEventListener('htmx:beforeOnLoad', (e) => {
        inFlight = false;
        const xhr = e.detail.xhr;
        const loc = xhr.getResponseHeader('HX-Redirect') || xhr.getResponseHeader('HX-Location')
          || (xhr.responseText || '').match(DL_RE)?.[0];
        if (take(loc)) { e.preventDefault(); return; }
        if (xhr.status >= 400) {
          e.preventDefault();
          const msg = (xhr.responseText || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100);
          finish({ error: `HTTP ${xhr.status}${msg ? ` (${msg})` : ''}`, status: xhr.status });
        }
      }, true);
      doc.addEventListener('htmx:sendError', () => { inFlight = false; }, true);

      // The page says "first click opens ads, second starts the download", so the
      // second click comes right after. After that, click again only if nothing happened.
      let clicks = 0;
      const click = () => {
        if (done || inFlight) return;
        if (++clicks > CFG.maxClicks) return clearInterval(clicker);
        onState(clicks <= 2 ? T.checking : T.retrying(clicks - 2, CFG.maxClicks - 2), 'run');
        btn.click();
      };
      setTimeout(click, CFG.firstClick);
      setTimeout(click, CFG.firstClick + CFG.secondClick);
      clicker = setInterval(click, CFG.clickEvery);
    });

    onState(T.opening, 'run');
    frame.src = page.href;
    mount.append(frame);
    return { promise, cancel: () => finish({ error: T.stopped, cancelled: true }) };
  }

  // ================================================================== demo
  // ffgrab demo: the real panel with a simulated run (no network, sample links).
  // Open any supported page with #ffgrab-demo, or paste the script on a page with that hash.
  const DEMO_LINKS = Array.from({ length: 12 }, (_, i) => {
    const n = String(i + 1).padStart(2, '0');
    return `https://fuckingfast.co/demo${n}aaaaaa#Example_Game_--_fitgirl-repacks.site_--_.part${n}.rar`;
  });

  // What a part frame shows in the real run: the top of the fuckingfast part page. Built with
  // the DOM and element.style (CSSOM) instead of inline markup, because some hosts' CSP
  // (paste.fitgirl-repacks.site: style-src 'self') drops inline style attributes.
  function drawPartPage(iframe, file) {
    const doc = iframe.contentDocument;
    if (!doc?.body) return;
    const el = (tag, css, text) => { const e = doc.createElement(tag); e.style.cssText = css; if (text) e.textContent = text; return e; };
    const p = (css, ...kids) => { const e = el('p', `text-align:center;${css}`); e.append(...kids); return e; };
    const link = (text, css = '') => el('a', `color:#00e;text-decoration:underline;${css}`, text);
    doc.body.style.cssText = 'margin:8px;padding:6px;font-family:sans-serif;font-size:16px;color:#000;background:#fff';
    const nav = p('margin:0 0 16px');
    ['Index', 'Speed', 'Help', 'Privacy', 'Terms', 'Contact', 'Login'].forEach((l, i) => { if (i) nav.append(' | '); nav.append(link(l)); });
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
      if (!slot) return resolve(false);
      setTimeout(() => resolve(false), 6000); // never wait forever on a blocked or slow script
      const go = () => {
        try {
          iframe.contentWindow.turnstile.render(slot, { sitekey: TS_TEST_SITEKEY, theme: 'light', size: 'compact', callback: onPass, 'error-callback': onPass });
          resolve(true);
        } catch { resolve(false); }
      };
      if (iframe.contentWindow.turnstile?.render) return go();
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
    const promise = new Promise((r) => { resolveP = r; });
    const page = h('iframe', { title: fileNameOf(link), srcdoc: '<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>' });
    page.addEventListener('load', () => drawPartPage(page, fileNameOf(link)), { once: true });
    const frame = h('div', { class: 'demo-frame' }, page);
    mount.append(frame);
    const at = (ms, fn) => timers.push(setTimeout(() => { if (!done) fn(); }, ms));
    const finish = (res) => {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      frame.remove();
      resolveP(res);
    };
    const ready = () => finish({ url: `https://dl.fuckingfast.co/dl/${id}-sample` });
    const jitter = 400 + ((seq * 337) % 700);
    onState(T.opening, 'run');
    if (seq === 6) { // one rate limit, to show the pause
      at(350, () => finish({ error: T.rateLimited, status: 429 }));
    } else if (seq === 3) { // one part asks for a check, like a real Turnstile challenge
      let passed = false;
      const pass = () => {
        if (passed) return;
        passed = true;
        frame.classList.remove('att');
        onState(T.requesting, 'run');
        at(500, ready);
      };
      at(400, () => onState(T.checking, 'run'));
      at(1400, () => {
        frame.classList.add('att');
        onState(T.stuck, 'att');
        renderTurnstileIn(page, pass).then((shown) => { if (!shown) at(2000, pass); });
      });
      at(12_000, pass); // nobody clicked: carry on so the demo never hangs
    } else {
      at(250, () => onState(T.checking, 'run'));
      at(250 + jitter, () => onState(T.requesting, 'run'));
      at(550 + jitter, ready);
    }
    return { promise, cancel: () => finish({ error: T.stopped, cancelled: true }) };
  }

  // ========================================================= fuckingfast.co
  function ffMode(initialLinks = [], { demo = false } = {}) {
    const ui = createPanel();
    const S = { jobs: [], running: false, stopReq: false, active: new Set(), times: [], conc: CFG.concurrency, prefix: '', game: '', cooldownUntil: 0, backoff: 0 };
    const baseTitle = document.title;

    const note = h('div', { class: 'note' });
    const bar = h('i');
    const stats = h('div', { class: 'stats' });
    const frames = h('div', { class: 'frames' });
    const framesBox = h('div', { class: 'framesbox' }, h('div', { class: 'inner' }, h('div', { class: 'hint' }, T.framesHint), frames));
    const showFrames = (open) => { framesBox.classList.toggle('open', open); framesBox.inert = !open; framesBox.setAttribute('aria-hidden', String(!open)); };
    showFrames(false);
    const list = h('div', { class: 'list' });
    const conc = h('select', { title: T.perTimeTitle, onchange: () => { S.conc = +conc.value; } },
      [1, 2, 3, 4, 6, 8].map((n) => h('option', { value: n, selected: n === CFG.concurrency }, T.perTime(n))));
    const btnStart = h('button', { class: 'btn primary', onclick: () => (S.running ? stop() : start()) }, T.start);
    const btnRetry = h('button', { class: 'btn', hidden: true, onclick: () => start(true) });
    const btnCopy = h('button', { class: 'btn', disabled: true, onclick: async () => flashBtn(btnCopy, (await copyText(okUrls().join('\n'))) ? T.copied : T.copyFailed) });
    const btnSave = h('button', { class: 'btn', title: T.save, disabled: true, onclick: () => saveFile(fileBase() + '.txt', exportText()) }, '.txt');
    const runView = h('div', { class: 'body flat' },
      note, h('div', { class: 'bar' }, bar), stats, framesBox, list,
      h('div', { class: 'row' }, btnStart, btnRetry, conc, h('span', { class: 'sp' }), btnCopy, btnSave));

    // Input view, used when no list came from the paste page.
    const ta = h('textarea', { placeholder: 'https://fuckingfast.co/…', 'aria-label': T.inputHelp });
    const taInfo = h('span', { class: 'hint' }, T.linksCount(0));
    const btnLoad = h('button', { class: 'btn primary', disabled: true, onclick: () => { setLinks(parseLinks(ta.value)); start(); } }, T.begin);
    ta.addEventListener('input', () => {
      const n = parseLinks(ta.value).length;
      taInfo.textContent = T.linksCount(n);
      btnLoad.disabled = !n;
    });
    const rv = recentView();
    const inputView = h('div', { class: 'body flat' },
      h('div', { class: 'note' }, T.inputHelp), ta, h('div', { class: 'row' }, taInfo, h('span', { class: 'sp' }), btnLoad),
      rv.el);

    const okUrls = () => S.jobs.filter((j) => j.url).map((j) => j.url);
    const fileBase = () => {
      const base = S.game || (S.jobs[0]?.file || 'links').replace(/[._-]*part\d+\.rar$/i, '');
      return base.replace(/[^\w.-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 80) + '_links';
    };
    // Plain list of links; failures go at the end as "#" comments (aria2 and JDownloader skip them).
    const exportText = () => {
      const fails = S.jobs.filter((j) => !j.url);
      return okUrls().join('\n') + (fails.length
        ? '\n\n' + fails.map((j) => `# ${T.failedLine}: ${j.file} (${j.link}) ${j.error || T.notProcessed}`).join('\n') : '') + '\n';
    };
    const flashBtn = (b, txt) => { const o = b.textContent; b.textContent = txt; setTimeout(() => { b.textContent = o; }, 1500); };

    function setJob(job, kind, text) {
      job.status = kind === 'att' ? 'run' : kind;
      job.dot.className = `dot ${kind === 'pending' ? '' : kind}`;
      job.stEl.textContent = text;
      job.stEl.title = text;
      job.row.classList.toggle('clickable', !!job.url);
      if (job.url && !job.row.hasAttribute('tabindex')) { job.row.tabIndex = 0; job.row.setAttribute('role', 'button'); }
      if (kind === 'ok' && !job.flashed) { job.flashed = true; job.row.classList.add('just-done'); }
    }

    function setLinks(links) {
      S.runId = Date.now();
      S.prefix = namePrefix(links.map(fileNameOf));
      S.game = gameName(S.prefix);
      if (S.game) ui.setTitle(S.game);
      S.jobs = links.map((link) => {
        const job = { link, file: fileNameOf(link), status: 'pending', url: null, error: null };
        job.dot = h('span', { class: 'dot' });
        job.nameEl = h('span', { class: 'name', title: job.file }, shortName(job.file, S.prefix));
        job.stEl = h('span', { class: 'st' }, T.queued);
        job.row = h('div', {
          class: 'item',
          onclick: async () => { if (job.url) setJob(job, 'ok', (await copyText(job.url)) ? T.linkCopied : T.copyFailed); },
          onkeydown: (e) => { if (job.url && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); job.row.click(); } },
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
      bar.style.width = `${total ? ((ok + fail) / total) * 100 : 0}%`;
      bar.style.background = fail && !left ? '#f59e0b' : '#22c55e';
      const avg = S.times.length ? S.times.reduce((a, b) => a + b, 0) / S.times.length : 0;
      fill(stats, [
        h('span', {}, h('b', {}, ok), ` ${T.statOk}`),
        h('span', {}, h('b', {}, fail), ` ${T.statFail}`),
        h('span', {}, h('b', {}, left), ` ${T.statLeft}`),
        S.running && avg && left ? h('span', {}, '~', h('b', {}, fmtTime((left * avg) / S.conc + Math.max(0, S.cooldownUntil - Date.now()))), ` ${T.statEta}`) : null,
      ]);
      ui.badge.textContent = `${ok}/${total}`;
      document.title = S.running ? `(${ok}/${total}) FF Grabber` : (ok || fail ? `${fail ? '!' : '✓'} ${ok}/${total} FF Grabber` : baseTitle);

      btnStart.textContent = S.running ? T.stop : left === total ? T.start : T.resume;
      btnStart.className = `btn ${S.running ? 'danger' : 'primary'}`;
      btnStart.hidden = !S.running && left === 0;
      btnRetry.hidden = S.running || !fail;
      btnRetry.textContent = T.retryFails(fail);
      btnCopy.disabled = btnSave.disabled = !ok;
      btnCopy.textContent = T.copyLinks(ok);
      conc.disabled = S.running;
    }

    // Rate limit: when FuckingFast answers HTTP 429, every worker pauses until the
    // cooldown ends, the pause doubles while it keeps happening, and the number of
    // parts at a time is halved. A rate-limited part goes back to the queue instead
    // of failing (up to CFG.rateRetries times).
    let cooldownTimer = 0;
    function coolDown() {
      const now = Date.now();
      if (now < S.cooldownUntil) return; // another part already started this cooldown
      S.backoff = Math.min(S.backoff ? S.backoff * 2 : CFG.backoff429, CFG.backoffMax);
      S.cooldownUntil = now + S.backoff;
      if (!S.active.size) showFrames(false); // nothing will run during the pause
      if (S.conc > 1) { S.conc = Math.max(1, Math.floor(S.conc / 2)); conc.value = String(S.conc); }
      clearInterval(cooldownTimer);
      const tick = () => {
        const left = Math.ceil((S.cooldownUntil - Date.now()) / 1000);
        if (left <= 0 || S.stopReq) {
          clearInterval(cooldownTimer);
          if (S.running && !S.stopReq) setNote(note, '', T.working);
          return;
        }
        setNote(note, 'warn', T.cooldown(left, S.conc));
        refresh(); // the time left includes the pause
      };
      tick();
      cooldownTimer = setInterval(tick, 1000);
    }

    // Waits for the cooldown and for a free slot (S.conc can drop while running).
    async function waitTurn(job) {
      while (!S.stopReq) {
        const wait = S.cooldownUntil - Date.now();
        if (wait > 0) {
          setJob(job, 'pending', T.wait429(Math.ceil(wait / 1000)));
          await sleep(Math.min(wait, 1000));
        } else if (S.active.size >= S.conc) {
          await sleep(250);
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
        if (!(await waitTurn(job))) { setJob(job, 'pending', T.stopped); break; }
        const t0 = performance.now();
        const onState = (txt, kind) => setJob(job, kind, txt);
        const r = demo ? demoPart(job.link, { mount: frames, onState }, S.jobs.indexOf(job) + attempt * 100)
          : resolvePart(job.link, { mount: frames, onState });
        S.active.add(r);
        showFrames(true);
        const res = await r.promise;
        S.active.delete(r);
        // Close a moment later, so the next part starting right away doesn't make it blink.
        if (!S.active.size) {
          if (Date.now() < S.cooldownUntil) showFrames(false); // paused: nothing will start soon
          else setTimeout(() => { if (!S.active.size) showFrames(false); }, 400);
        }

        if (res.title && !job.link.includes('#') && res.status !== 429) { job.file = res.title; job.nameEl.textContent = job.nameEl.title = res.title; }
        if (res.url) {
          job.url = res.url; job.error = null;
          S.times.push(performance.now() - t0);
          S.backoff = 0; // things are flowing again
          setJob(job, 'ok', T.ready);
          break;
        }
        job.error = res.error;
        if (res.cancelled) { setJob(job, 'pending', T.stopped); break; }
        if (res.status === 429 && !S.stopReq && ++limited <= CFG.rateRetries) {
          coolDown();
          continue;
        }
        setJob(job, 'fail', res.error);
        break;
      }
      refresh();
    }

    async function runQueue(queue, n) {
      let next = 0;
      const worker = async () => { while (!S.stopReq && next < queue.length) await runJob(queue[next++]); };
      await Promise.all(Array.from({ length: Math.min(n, queue.length) }, worker));
    }

    async function start(onlyFailed = false) {
      const queue = S.jobs.filter((j) => (onlyFailed ? j.status === 'fail' : j.status !== 'ok'));
      if (!queue.length || S.running) return;
      queue.forEach((j) => setJob(j, 'pending', T.queued));
      S.running = true; S.stopReq = false;
      setNote(note, '', T.working);
      refresh();

      S.cooldownUntil = 0; S.backoff = 0;
      await runQueue(queue, S.conc);
      for (let k = 0; k < CFG.retries && !S.stopReq && !onlyFailed; k++) {
        const failed = S.jobs.filter((j) => j.status === 'fail');
        if (!failed.length) break;
        setNote(note, 'warn', T.retryPass(failed.length));
        failed.forEach((j) => setJob(j, 'pending', T.queuedRetry));
        await runQueue(failed, 1);
      }

      S.running = false;
      refresh();
      finished();
    }

    function stop() {
      S.stopReq = true;
      S.active.forEach((a) => a.cancel());
      setNote(note, 'warn', T.stoppedNote);
    }

    function remember() {
      const links = okUrls();
      if (!links.length || demo) return;
      const entry = { id: S.runId, at: Date.now(), game: S.game || fileBase().replace(/_links$/, '').replace(/_/g, ' '),
        total: S.jobs.length, ok: links.length, links };
      recent.add(entry);
      // Only delivered if the opener really is a FitGirl page (targetOrigin check).
      try { if (window.opener) OPENER_ORIGINS.forEach((o) => window.opener.postMessage({ type: 'ffgrab:run', entry }, o)); } catch {}
    }

    async function finished() {
      remember();
      if (S.stopReq) return;
      const ok = okUrls().length, total = S.jobs.length, fail = total - ok;
      const copied = !demo && ok > 0 && await copyText(okUrls().join('\n'));
      const what = copied ? T.linksCopied(ok) : ok ? T.useButtons : '';
      if (!fail) setNote(note, 'ok', h('b', {}, T.allDone), what);
      else setNote(note, ok ? 'warn' : 'err', h('b', {}, T.someFailed(ok, total)), what, T.retryHint);
    }

    const guard = (e) => { if (S.running) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', guard);
    ui.onclose = () => {
      if (S.running && !confirm(T.confirmClose)) return false;
      if (S.running) stop();
      document.title = baseTitle;
      window.removeEventListener('beforeunload', guard);
    };
    document.addEventListener('visibilitychange', () => {
      if (!S.running) return;
      if (document.hidden) setNote(note, 'warn', T.background);
      else setNote(note, '', T.working);
    });

    if (initialLinks.length) {
      setLinks(initialLinks);
      if (demo) ui.badge.after(h('span', { class: 'badge demo', title: T.demoNote }, T.demoBadge));
      start();
    }
    else ui.body.append(inputView);
  }

  // ==================================================================== boot
  const host = location.hostname;
  const DEMO = location.hash === '#ffgrab-demo';
  if (DEMO) {
    history.replaceState(null, '', location.pathname + location.search);
    if (!window.__ffgrabTestConfig) Object.assign(CFG, { backoff429: 3_000 }); // a short pause reads better in a demo
    ffMode(DEMO_LINKS, { demo: true });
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
    if (location.hash.startsWith('#' + HASH_KEY)) {
      try { links = parseLinks(JSON.parse(decodeURIComponent(location.hash.slice(HASH_KEY.length + 1)))); } catch {}
      history.replaceState(null, '', location.pathname + location.search); // a reload won't start over
    }
    if (links.length || !IS_USERSCRIPT) {
      ffMode(links);
    } else {
      // Userscript on a regular fuckingfast page: only a small button.
      const pillHost = h('div');
      const root = pillHost.attachShadow({ mode: 'open' });
      const open = () => { pillHost.remove(); ffMode(); };
      applyCss(root);
      root.append(h('button', { class: 'pill', onclick: open }, 'FF Grabber'));
      document.body.append(pillHost);
      window.__ffGrabber = { show: open };
    }
  } else {
    const ui = createPanel();
    ui.body.append(h('div', { class: 'note warn' }, T.wrongSite));
  }
})();
