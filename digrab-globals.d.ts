// Types for what the page and the userscript manager provide around the script. Used only by
// `npm run typecheck`; it is not part of the userscript.

interface Window {
  /** The open panel (or, on a plain fuckingfast page, the button that opens it). */
  __digrab?: { show(): void };
  /** Tests shorten the waits through this hook; nothing sets it in normal use. */
  __digrabTestConfig?: Record<string, number>;
  /** Cloudflare's Turnstile, once its script has loaded in a frame. */
  turnstile?: { render(container: HTMLElement, options: Record<string, unknown>): string };
}

/** Present only when a userscript manager runs the script. */
declare const GM_info: unknown;
declare const GM: unknown;
