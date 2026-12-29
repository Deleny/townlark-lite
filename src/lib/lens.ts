/** The sums behind the glass lens in the web tab bar. No drawing happens here, so it can be tested. */

export const BAR_HEIGHT = 62;
export const BAR_PAD = 4;
/** How far the lifted lens stands out above and below the bar. */
const RISE = 7;
const WIDER = 1.34;

const MAX_BAR = 420;
const SIDE = 20;

/** How wide the bar is on a page this wide. Null when the page is hidden behind another screen, and so has no width. */
export const barWidth = (page: number): number | null => (page < 160 ? null : Math.round(Math.min(MAX_BAR, page - SIDE * 2)));

export type Size = { width: number; height: number };

export const itemWidth = (bar: number, count: number): number => (bar - BAR_PAD * 2) / count;
export const centerOf = (index: number, bar: number, count: number): number => BAR_PAD + itemWidth(bar, count) * (index + 0.5);

export function indexAt(x: number, bar: number, count: number): number {
  return Math.min(count - 1, Math.max(0, Math.floor((x - BAR_PAD) / itemWidth(bar, count))));
}

/** The lens follows the finger, but never leaves the first or the last tab. */
export const clampX = (x: number, bar: number, count: number): number =>
  Math.min(centerOf(count - 1, bar, count), Math.max(centerOf(0, bar, count), x));

export const lifted = (bar: number, count: number): Size => ({
  width: Math.round(itemWidth(bar, count) * WIDER),
  height: BAR_HEIGHT + RISE * 2,
});

/** The size between resting on a tab (lift 0) and held as a lens (lift 1). Moving fast stretches it a little. */
export function lensSize(lift: number, speed: number, bar: number, count: number): Size {
  const top = lifted(bar, count);
  const rest = { width: itemWidth(bar, count), height: BAR_HEIGHT - BAR_PAD * 2 };
  const stretch = Math.min(0.16, Math.abs(speed) / 9000) * Math.max(0, lift);
  return {
    width: (rest.width + (top.width - rest.width) * lift) * (1 + stretch),
    height: (rest.height + (top.height - rest.height) * lift) * (1 - stretch * 0.45),
  };
}

export type Spring = { at: number; speed: number };

/** One step of a damped spring. `ratio` 1 stops without a bounce, less than 1 overshoots a little. */
export function spring(state: Spring, target: number, seconds: number, stiffness: number, ratio: number): Spring {
  const damping = 2 * Math.sqrt(stiffness) * ratio;
  let { at, speed } = state;
  const steps = Math.max(1, Math.ceil(seconds / 0.004));
  const step = seconds / steps;
  for (let i = 0; i < steps; i += 1) {
    speed += (stiffness * (target - at) - damping * speed) * step;
    at += speed * step;
  }
  return { at, speed };
}

/**
 * Where each point of the lens takes its picture from, as pixels for an SVG displacement filter.
 * Red moves sideways, green up and down, 128 means "stay". The middle is flat. The rounded rim bends inwards,
 * the way a thick piece of glass does. It must not bend faster than the picture moves on, or letters fold over
 * themselves: keep the bend in pixels under half the width of the rim.
 */
export function lensMap({ width, height }: Size, lens: Size, rim: number): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(width * height * 4);
  const halfW = lens.width / 2;
  const halfH = lens.height / 2;
  const round = Math.min(halfW, halfH);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const px = x + 0.5 - width / 2;
      const py = y + 0.5 - height / 2;
      const qx = Math.abs(px) - (halfW - round);
      const qy = Math.abs(py) - (halfH - round);
      const cx = Math.max(qx, 0);
      const cy = Math.max(qy, 0);
      const length = Math.hypot(cx, cy);
      const depth = round - (length + Math.min(Math.max(qx, qy), 0));
      const t = Math.min(1, Math.max(0, 1 - depth / rim));
      const bend = t * t;
      const i = (y * width + x) * 4;
      out[i] = 128 - (length ? (Math.sign(px) * cx) / length : 0) * bend * 127;
      out[i + 1] = 128 - (length ? (Math.sign(py) * cy) / length : 0) * bend * 127;
      out[i + 2] = 128;
      out[i + 3] = 255;
    }
  }
  return out;
}

/** A path that covers the bar and leaves out the lens, so the plain icons never show through the tinted ones. */
export function outsideLens(cx: number, cy: number, { width, height }: Size, bar: number): string {
  const r = Math.min(width, height) / 2;
  const left = cx - width / 2;
  const top = cy - height / 2;
  const far = 40;
  return `M${-far} ${-far}H${bar + far}V${BAR_HEIGHT + far}H${-far}Z`
    + `M${left + r} ${top}H${left + width - r}A${r} ${r} 0 0 1 ${left + width - r} ${top + height}H${left + r}A${r} ${r} 0 0 1 ${left + r} ${top}Z`;
}
