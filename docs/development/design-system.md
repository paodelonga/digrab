# Design system

The panel is drawn by the script. There is no stylesheet to load: the CSS is built in the script and attached to a shadow root.

## Why a shadow root with constructed styles

The panel sits inside pages it does not control. A shadow root (`attachShadow({ mode: 'open' })`) keeps the page's CSS out and the panel's CSS in. The styles are attached with `adoptedStyleSheets`, because the FitGirl paste has a `style-src 'self'` policy that blocks an inline `<style>` tag. The demo is built with DOM and CSSOM calls for the same reason.

## Tokens

Colors, type, spacing, radii, heights, shadows and motion are custom properties in one block at the top of the panel's CSS (`:host { … }`). `npm run check` fails when a raw color appears outside that block.

| Group | Tokens |
| --- | --- |
| Surfaces | `--surface-0` to `--surface-3` |
| Lines | `--line-soft`, `--line`, `--line-strong` (field borders, 3:1 or more) |
| Text | `--text`, `--text-2`, `--text-muted`, `--text-faint`, `--text-off`, `--text-max` |
| Brand | `--accent` (Digrab Blue `#2563eb`), `--accent-hover`, `--on-accent`, `--focus`, `--link` |
| Status | `--ok`, `--warn`, `--err`, `--att` (a part that needs you), each with `-bg` and `-fg` |
| Type | `--font`, `--mono`, `--fs-xs` to `--fs-lg`, `--lh`, `--fw-medium`, `--fw-bold` |
| Space | `--sp-1` to `--sp-6` (4 to 16 px) |
| Shape | `--r-sm`, `--r-md`, `--r-lg`, `--r-full`, control heights `--h-sm`, `--h-md`, `--h-lg` |
| Layers | `--shadow-1`, `--shadow-2` |
| Motion | `--ease`, `--t-fast`, `--t`, `--t-slow` |
| Layout | `--panel-w` (420 px), `--edge`, `--mark` (the symbol beside a title) |

A few more tokens cover scrollbars, the info note, idle dots, flashes and the error line (`--scroll`, `--info-bg`, `--idle`, `--ok-flash`, `--err-line`, `--fs-icon`). The block at the top of the CSS in the script is the full list.

## Motion

One curve for everything: `cubic-bezier(0.22, 1, 0.36, 1)`, in three durations (0.25 s, 0.35 s, 0.8 s). `prefers-reduced-motion: reduce` turns transitions off. Check motion with `npm run demo-video`: there should be no jumps in the panel height.

## The symbol

The Digrab symbol is drawn on a 48 unit grid by `BRAND_MARK` in the script. It is the same geometry as the `@icon` in the header, and `npm run check` compares them. The panel paints the symbol from its tokens, so colors are not compared.

## Brand assets

The brand kit (symbol, lockups, palette, typography, guidelines) lives in a separate repository, [paodelonga/digrab-branding](https://github.com/paodelonga/digrab-branding). The images in `assets/` come from it.

## Accessibility

The panel targets WCAG 2.1 AA: text contrast, a visible focus ring (`--focus`), names on every control that changes with state (the collapse button says what the next click does), and keyboard use (<kbd>Enter</kbd> on a finished part copies its link). Tests also read accessible names for `null` and `undefined`.
