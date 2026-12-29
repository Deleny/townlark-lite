/** Browsers have no Liquid Glass. Any browser that can blur what is behind an element gets a close likeness of it. */
export const hasGlass: boolean =
  typeof CSS !== 'undefined' && (CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)'));
