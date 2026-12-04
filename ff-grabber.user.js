// ==UserScript==
// @name              FF Grabber
// @name:pt-BR        FF Grabber
// @namespace         https://github.com/paodelonga/ff-grabber
// @version           2.1.1
// @description       Gets the direct download links (dl.fuckingfast.co) for the parts listed in a FitGirl paste.
// @description:pt-BR Pega os links diretos de download (dl.fuckingfast.co) das parts listadas numa paste da FitGirl.
// @author            paodelonga
// @license           MIT
// @homepageURL       https://github.com/paodelonga/ff-grabber
// @supportURL        https://github.com/paodelonga/ff-grabber/issues
// @updateURL         https://raw.githubusercontent.com/paodelonga/ff-grabber/main/ff-grabber.user.js
// @downloadURL       https://raw.githubusercontent.com/paodelonga/ff-grabber/main/ff-grabber.user.js
// @icon              data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCI+PHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiByeD0iMTQiIGZpbGw9IiMxNTE3MWMiLz48cGF0aCBkPSJNMzIgMTJ2MjhtLTEyLTEyIDEyIDEyIDEyLTEyTTE2IDUwaDMyIiBzdHJva2U9IiMzYjgyZjYiIHN0cm9rZS13aWR0aD0iNiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+
// @match             https://paste.fitgirl-repacks.site/*
// @match             https://fuckingfast.co/*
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
    backoff429: 10_000,
  };
  const HASH_KEY = 'ffgrab=';
  const FF_RE = /https?:\/\/(?:www\.)?fuckingfast\.co\/[^\s"'<>\])]+/gi;
  const DL_RE = /https:\/\/dl\.fuckingfast\.co\/[^\s"'<>\\]+/;
  const IS_USERSCRIPT = typeof GM_info !== 'undefined' || typeof GM !== 'undefined';
  const SOURCE = `(${ffGrabber.toString()})();`;

  // ------------------------------------------------------------------- i18n
  const STRINGS = {
    pt: {
      minimize: 'Minimizar', close: 'Fechar',
      reading: 'Lendo a paste...',
      noLinks: 'Nenhum link do fuckingfast.co nesta paste.',
      found: (n) => `${n} parts nesta paste. Marque as que você quer baixar.`,
      filter: 'Filtrar (ex.: part0, optional)',
      all: 'Todas', none: 'Nenhuma',
      go: (n) => `Pegar links diretos (${n})`,
      goNone: 'Marque pelo menos uma part',
      popupBlocked: 'O navegador bloqueou a nova aba. ',
      openHere: 'Abrir aqui',
      openedUS: (n) => `A aba do fuckingfast abriu e já está processando ${n} parts. Acompanhe por lá.`,
      consoleStep: 'Na aba nova: F12, aba Console, Ctrl+V e Enter. ',
      scriptCopied: 'O script já está na área de transferência. ',
      scriptNotCopied: 'Não deu para copiar o script, use o botão abaixo. ',
      allowPasting: 'Na primeira vez o navegador pede para digitar "allow pasting".',
      copyScript: 'Copiar script', copied: 'Copiado', copyFailed: 'Falhou',
      shiftTip: 'Shift+clique marca um intervalo.',
      copyList: 'Copiar lista de parts',
      wrongSite: 'Abra uma paste da FitGirl (paste.fitgirl-repacks.site) ou uma página do fuckingfast.co.',
      inputHelp: 'Cole os links do fuckingfast.co, um por linha (o texto inteiro da paste também serve).',
      linksCount: (n) => `${n} link${n === 1 ? '' : 's'}`,
      begin: 'Começar',
      queued: 'Na fila', queuedRetry: 'Na fila (nova tentativa)',
      opening: 'Abrindo', checking: 'Verificando',
      retrying: (a, b) => `Nova tentativa (${a}/${b})`,
      requesting: 'Pedindo o link', ready: 'Pronto', stopped: 'Parado',
      timeout: 'Tempo esgotado',
      leftSite: 'A página saiu do fuckingfast',
      removed: 'Arquivo removido',
      noButton: 'Botão de download não encontrado',
      cfCheck: 'Cloudflare: clique no quadro',
      stuck: 'Travou, veja se tem captcha no quadro',
      wait429: (s) => `Servidor pediu pausa, aguardando ${s}s`,
      framesHint: 'Se aparecer um captcha aqui, clique nele.',
      perTime: (n) => `${n} por vez`,
      perTimeTitle: 'Quantas parts ao mesmo tempo',
      statOk: 'prontos', statFail: 'falhas', statLeft: 'restantes', statEta: 'faltando',
      start: 'Iniciar', stop: 'Parar', resume: 'Continuar',
      retryFails: (n) => `Tentar de novo (${n})`,
      copyLinks: (n) => `Copiar ${n} link${n === 1 ? '' : 's'}`,
      save: 'Salvar .txt',
      working: 'Processando. Deixe esta aba aberta (o painel pode ser minimizado). Quadro roxo precisa de um clique seu.',
      background: 'A aba está em segundo plano e o navegador pode deixar tudo mais lento.',
      retryPass: (n) => `Tentando de novo ${n} part${n === 1 ? '' : 's'}, uma de cada vez.`,
      stoppedNote: 'Parado. "Continuar" retoma de onde parou.',
      allDone: 'Terminou. ',
      someFailed: (ok, total) => `${ok} de ${total} prontos. `,
      linksCopied: (n) => `${n} link${n === 1 ? '' : 's'} copiado${n === 1 ? '' : 's'}, é só colar no gerenciador de downloads.`,
      useButtons: 'Use "Copiar" ou "Salvar .txt" para pegar os links.',
      retryHint: ' As que falharam podem ser tentadas de novo pelo botão.',
      confirmClose: 'O FF Grabber ainda está rodando. Parar e fechar?',
      linkCopied: 'Link copiado',
      failedLine: 'FALHOU', notProcessed: 'não processada',
    },
    en: {
      minimize: 'Minimize', close: 'Close',
      reading: 'Reading the paste...',
      noLinks: 'No fuckingfast.co links in this paste.',
      found: (n) => `${n} parts in this paste. Tick the ones you want.`,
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
      shiftTip: 'Shift+click ticks a range.',
      copyList: 'Copy part list',
      wrongSite: 'Open a FitGirl paste (paste.fitgirl-repacks.site) or a fuckingfast.co page.',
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
      wait429: (s) => `Rate limited, waiting ${s}s`,
      framesHint: 'If a captcha shows up here, click it.',
      perTime: (n) => `${n} at a time`,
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
  const namePrefix = (names) => {
    if (names.length < 2) return '';
    let p = names[0];
    for (const s of names) while (p && !s.startsWith(p)) p = p.slice(0, -1);
    p = p.replace(/[^._\-\s]*$/, '');
    return p.length >= 8 ? p : '';
  };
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
    .btn.primary { background: #3b82f6; border-color: #3b82f6; color: #fff; }
    .btn.primary:hover:not(:disabled) { background: #2f6fd8; }
    .btn.danger { background: #3a1d1d; border-color: #5b2a2a; color: #ffc9c9; }
    .btn.big { width: 100%; padding: 10px; font-size: 14px; }
    .btn[hidden] { display: none; }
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
    .item input { margin: 0; accent-color: #3b82f6; }
    .name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .st { color: #9aa3b2; font-size: 11px; white-space: nowrap; max-width: 50%; overflow: hidden; text-overflow: ellipsis; }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: #4b5260; flex: none; }
    .dot.run { background: #f59e0b; animation: pulse 1s infinite; }
    .dot.ok { background: #22c55e; }
    .dot.fail { background: #ef4444; }
    .dot.att { background: #a855f7; animation: pulse .6s infinite; }
    @keyframes pulse { 50% { opacity: .35; } }
    .framesbox { display: flex; flex-direction: column; gap: 6px; }
    .framesbox[hidden] { display: none; }
    .hint { font-size: 11px; color: #9aa3b2; }
    .frames { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; }
    .frames iframe { width: 300px; height: 110px; border: 1px solid #2c313a; border-radius: 6px; background: #fff; flex: none; }
    .frames iframe.att { outline: 2px solid #a855f7; height: 220px; }
    input[type=text], textarea, select { font: inherit; color: #e7e9ee; background: #0f1115; border: 1px solid #2c313a;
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
      close() { if (api.onclose?.() === false) return; host.remove(); delete window.__ffGrabber; },
      show() { panel.classList.remove('min'); if (!host.isConnected) document.body.append(host); },
    };
    const panel = h('div', { class: 'panel' },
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
  const setNote = (el, kind, ...content) => { el.className = `note ${kind || ''}`; el.replaceChildren(...content); };

  // ============================================================ paste page
  async function pasteMode() {
    const ui = createPanel();
    const note = h('div', { class: 'note' }, T.reading);
    ui.body.append(note);

    // PrivateBin decrypts the paste after load, so wait for the links to appear.
    const collect = () => parseLinks([...document.querySelectorAll('a[href*="fuckingfast.co"]')].map((a) => a.href));
    const links = await waitFor(() => { const l = collect(); return l.length ? l : null; }, 20_000);
    if (!links) return setNote(note, 'warn', T.noLinks);

    const items = links.map((link) => ({ link, file: fileNameOf(link), checked: true }));
    const prefix = namePrefix(items.map((i) => i.file));
    const game = gameName(prefix);
    if (game) ui.setTitle(game);

    let last = -1;
    const go = h('button', { class: 'btn primary big' });
    const filter = h('input', { type: 'text', placeholder: T.filter });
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

    items.forEach((it, idx) => {
      it.box = h('input', { type: 'checkbox', checked: true });
      it.row = h('label', { class: 'item clickable', title: it.file },
        it.box, h('span', { class: 'name' }, it.file.slice(prefix.length) || it.file));
      it.box.addEventListener('click', (e) => {
        if (e.shiftKey && last >= 0) {
          const [a, b] = [Math.min(last, idx), Math.max(last, idx)];
          for (let k = a; k <= b; k++) if (!items[k].row.classList.contains('hide')) items[k].box.checked = it.box.checked;
        }
        last = idx;
        items.forEach((x) => { x.checked = x.box.checked; });
        update();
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

    setNote(note, '', T.found(links.length));
    ui.body.append(
      h('div', { class: 'row' }, filter,
        h('button', { class: 'btn', onclick: () => setAll(true) }, T.all),
        h('button', { class: 'btn', onclick: () => setAll(false) }, T.none)),
      list, go, help,
      h('div', { class: 'row' }, h('span', { class: 'hint' }, T.shiftTip), h('span', { class: 'sp' }), copyList));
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

  // ========================================================= fuckingfast.co
  function ffMode(initialLinks = []) {
    const ui = createPanel();
    const S = { jobs: [], running: false, stopReq: false, active: new Set(), times: [], conc: CFG.concurrency, prefix: '', game: '' };
    const baseTitle = document.title;

    const note = h('div', { class: 'note' });
    const bar = h('i');
    const stats = h('div', { class: 'stats' });
    const frames = h('div', { class: 'frames' });
    const framesBox = h('div', { class: 'framesbox', hidden: true }, h('div', { class: 'hint' }, T.framesHint), frames);
    const list = h('div', { class: 'list' });
    const conc = h('select', { title: T.perTimeTitle, onchange: () => { S.conc = +conc.value; } },
      [1, 2, 3, 4].map((n) => h('option', { value: n, selected: n === CFG.concurrency }, T.perTime(n))));
    const btnStart = h('button', { class: 'btn primary', onclick: () => (S.running ? stop() : start()) }, T.start);
    const btnRetry = h('button', { class: 'btn', hidden: true, onclick: () => start(true) });
    const btnCopy = h('button', { class: 'btn', disabled: true, onclick: async () => flashBtn(btnCopy, (await copyText(okUrls().join('\n'))) ? T.copied : T.copyFailed) });
    const btnSave = h('button', { class: 'btn', disabled: true, onclick: () => saveFile(fileBase() + '.txt', exportText()) }, T.save);
    const runView = h('div', { class: 'body flat' },
      note, h('div', { class: 'bar' }, bar), stats, framesBox, list,
      h('div', { class: 'row' }, btnStart, btnRetry, conc, h('span', { class: 'sp' }), btnCopy, btnSave));

    // Input view, used when no list came from the paste page.
    const ta = h('textarea', { placeholder: T.inputHelp });
    const taInfo = h('span', { class: 'hint' }, T.linksCount(0));
    const btnLoad = h('button', { class: 'btn primary', disabled: true, onclick: () => { setLinks(parseLinks(ta.value)); start(); } }, T.begin);
    ta.addEventListener('input', () => {
      const n = parseLinks(ta.value).length;
      taInfo.textContent = T.linksCount(n);
      btnLoad.disabled = !n;
    });
    const inputView = h('div', { class: 'body flat' },
      h('div', { class: 'note' }, T.inputHelp), ta, h('div', { class: 'row' }, taInfo, h('span', { class: 'sp' }), btnLoad));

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
    }

    function setLinks(links) {
      S.prefix = namePrefix(links.map(fileNameOf));
      S.game = gameName(S.prefix);
      if (S.game) ui.setTitle(S.game);
      S.jobs = links.map((link) => {
        const job = { link, file: fileNameOf(link), status: 'pending', url: null, error: null };
        job.dot = h('span', { class: 'dot' });
        job.nameEl = h('span', { class: 'name', title: job.file }, job.file.slice(S.prefix.length) || job.file);
        job.stEl = h('span', { class: 'st' }, T.queued);
        job.row = h('div', {
          class: 'item',
          onclick: async () => { if (job.url) setJob(job, 'ok', (await copyText(job.url)) ? T.linkCopied : T.copyFailed); },
        }, job.dot, job.nameEl, job.stEl);
        return job;
      });
      list.replaceChildren(...S.jobs.map((j) => j.row));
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
      // replaceChildren turns null into the text "null", so filter the optional ETA out
      stats.replaceChildren(...[
        h('span', {}, h('b', {}, ok), ` ${T.statOk}`),
        h('span', {}, h('b', {}, fail), ` ${T.statFail}`),
        h('span', {}, h('b', {}, left), ` ${T.statLeft}`),
        S.running && avg && left ? h('span', {}, '~', h('b', {}, fmtTime((left * avg) / S.conc)), ` ${T.statEta}`) : null,
      ].filter(Boolean));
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

    async function runJob(job) {
      job.row.scrollIntoView({ block: 'nearest' });
      for (let attempt = 0; attempt < 2; attempt++) {
        const t0 = performance.now();
        const r = resolvePart(job.link, { mount: frames, onState: (txt, kind) => setJob(job, kind, txt) });
        S.active.add(r);
        framesBox.hidden = false;
        const res = await r.promise;
        S.active.delete(r);
        if (!S.active.size) framesBox.hidden = true;

        if (res.title && !job.link.includes('#')) { job.file = res.title; job.nameEl.textContent = job.nameEl.title = res.title; }
        if (res.url) {
          job.url = res.url; job.error = null;
          S.times.push(performance.now() - t0);
          setJob(job, 'ok', T.ready);
          break;
        }
        job.error = res.error;
        if (res.cancelled) { setJob(job, 'pending', T.stopped); break; }
        if (res.status === 429 && attempt === 0 && !S.stopReq) {
          setJob(job, 'run', T.wait429(CFG.backoff429 / 1000));
          await sleep(CFG.backoff429);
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

    async function finished() {
      if (S.stopReq) return;
      const ok = okUrls().length, total = S.jobs.length, fail = total - ok;
      const copied = ok > 0 && await copyText(okUrls().join('\n'));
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

    if (initialLinks.length) { setLinks(initialLinks); start(); }
    else ui.body.append(inputView);
  }

  // ==================================================================== boot
  const host = location.hostname;
  if (host === 'paste.fitgirl-repacks.site') {
    pasteMode();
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
