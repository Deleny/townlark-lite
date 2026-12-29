import type { CSSProperties } from 'react';

import type { Theme } from '@/lib/theme';

/** Styles for the glass on the web. Colors come in as CSS variables from the theme. */
export const GLASS_CSS = `
.tl-glass{background:var(--tl-fill);-webkit-backdrop-filter:blur(18px) saturate(180%);backdrop-filter:blur(18px) saturate(180%)}
.tl-edge{box-shadow:inset 0 0 0 .5px var(--tl-line),inset .75px .75px .5px -.25px var(--tl-shine),inset -.75px -.75px .5px -.25px var(--tl-shine),0 0 1px var(--tl-shade),0 6px 22px var(--tl-shade)}
.tl-button{position:absolute;inset:0;border-radius:999px}
.tl-dock{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:center;align-items:flex-end;box-sizing:border-box;pointer-events:none;z-index:1}
.tl-fade{position:absolute;inset:0;background:linear-gradient(to top,var(--tl-page),transparent);opacity:.72}
.tl-bar{position:relative;height:62px;pointer-events:auto;touch-action:none;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
.tl-body{position:absolute;inset:0;border-radius:31px}
.tl-items{position:absolute;left:0;top:0;height:62px;display:flex;padding:0 4px;box-sizing:border-box;pointer-events:none}
.tl-item{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:10.5px;line-height:14px;font-weight:600;letter-spacing:.1px}
.tl-item span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tl-lens{position:absolute;overflow:hidden;pointer-events:none}
.tl-rest{position:absolute;inset:0;background:var(--tl-rest)}
.tl-bent{position:absolute;left:50%;top:50%}
.tl-rim{position:absolute;pointer-events:none;opacity:0;box-shadow:inset 0 0 0 .75px var(--tl-line),inset 1.5px 1.5px 1.5px -.75px var(--tl-shine),inset -1.5px -1.5px 1.5px -.75px var(--tl-shine),inset 0 0 9px var(--tl-inner),0 4px 14px var(--tl-shade)}
.tl-rim::after{content:"";position:absolute;inset:.5px;border-radius:inherit;padding:1.25px;background:conic-gradient(from 210deg,#ff5f5f55,#ffd35f55,#5fffb055,#5fb4ff66,#c05fff55,#ffffff00 58%,#ffffff00 82%,#ff5f5f55);-webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
.tl-hits{position:absolute;inset:0;display:flex;padding:0 4px}
.tl-hit{flex:1 1 0;min-width:0;height:100%;margin:0;padding:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer;border-radius:27px;touch-action:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.tl-hit:focus{outline:none}
.tl-hit:focus-visible{outline:2px solid var(--tl-tint);outline-offset:-5px}
@media (prefers-reduced-transparency:reduce){.tl-glass{background:var(--tl-solid);-webkit-backdrop-filter:none;backdrop-filter:none}}
@media (prefers-contrast:more){.tl-glass{background:var(--tl-solid);-webkit-backdrop-filter:none;backdrop-filter:none}.tl-edge{box-shadow:inset 0 0 0 1px var(--tl-ink)}}
`;

export const glassColors = (theme: Theme): CSSProperties =>
  ({
    '--tl-page': theme.page,
    '--tl-solid': theme.card,
    '--tl-ink': theme.ink,
    '--tl-tint': theme.accentText,
    '--tl-fill': theme.dark ? 'rgba(38,45,43,.56)' : 'rgba(255,255,255,.62)',
    '--tl-rest': theme.dark ? 'rgba(255,255,255,.13)' : 'rgba(27,33,31,.085)',
    '--tl-line': theme.dark ? 'rgba(255,255,255,.11)' : 'rgba(27,33,31,.09)',
    '--tl-shine': theme.dark ? 'rgba(255,255,255,.34)' : 'rgba(255,255,255,.95)',
    '--tl-inner': theme.dark ? 'rgba(255,255,255,.10)' : 'rgba(27,33,31,.10)',
    '--tl-shade': theme.dark ? 'rgba(0,0,0,.38)' : 'rgba(27,33,31,.14)',
  }) as CSSProperties;
