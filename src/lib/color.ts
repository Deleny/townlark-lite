/** Color helpers, so any accent an owner picks stays readable in light and dark mode. */

type Rgb = [number, number, number];

const parse = (hex: string): Rgb => {
  const value = /^#[0-9a-f]{6}$/i.test(hex) ? hex : '#0F766E';
  return [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)) as Rgb;
};

const format = (rgb: Rgb) => '#' + rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('').toUpperCase();

export function mix(from: string, to: string, amount: number): string {
  const a = parse(from);
  const b = parse(to);
  return format(a.map((c, i) => c + (b[i]! - c) * amount) as Rgb);
}

function luminance(hex: string): number {
  const [r, g, b] = parse(hex).map((c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

/** Black or white, whichever reads better on this background. */
export const inkOn = (background: string) =>
  contrast('#000000', background) > contrast('#FFFFFF', background) ? '#000000' : '#FFFFFF';

/** Moves a color toward black or white until text in it is readable on the background. */
export function readable(color: string, background: string, target = 4.5): string {
  const toward = luminance(background) > 0.35 ? '#000000' : '#FFFFFF';
  for (let amount = 0; amount <= 1; amount += 0.05) {
    const candidate = mix(color, toward, amount);
    if (contrast(candidate, background) >= target) return candidate;
  }
  return toward;
}

/** Like `readable`, but on a dark background it turns the color's own light up instead of mixing in white, so it keeps its hue. */
export function vivid(color: string, background: string, target = 4.8): string {
  if (luminance(background) > 0.35) return readable(color, background);
  const rgb = parse(color);
  const [top, low] = [Math.max(...rgb), Math.min(...rgb)];
  if (top - low < 24) return readable(color, background, target);
  for (let light = 0.4; light < 0.9; light += 0.02) {
    const spread = (1 - Math.abs(2 * light - 1)) * 0.62 * 255;
    const candidate = format(rgb.map((c) => light * 255 - spread / 2 + ((c - low) / (top - low)) * spread) as Rgb);
    if (contrast(candidate, background) >= target) return candidate;
  }
  return readable(color, background, target);
}
