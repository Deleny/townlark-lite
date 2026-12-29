import { inkOn, mix, readable, vivid } from './color';

const LIGHT = { page: '#F7F6F2', card: '#FFFFFF', ink: '#1B211F', soft: '#59625E', line: '#E1E1DA', bad: '#A3281F', good: '#17603B', star: '#B7791F' };
const DARK = { page: '#111514', card: '#1B211F', ink: '#EEF2F0', soft: '#A6B0AC', line: '#303835', bad: '#FF9D94', good: '#8FDCAE', star: '#F0B94D' };

export type Theme = typeof LIGHT & {
  dark: boolean;
  /** Fill for buttons, and the color of text on it. */
  accent: string;
  onAccent: string;
  /** The accent as text on the page, adjusted until it is readable. */
  accentText: string;
  /** The accent inside glass: brighter in the dark, where glass takes some of the color away. */
  glassTint: string;
  /** A light wash of the accent, for selected chips and quiet boxes. */
  accentSoft: string;
};

export function makeTheme(accent: string, dark: boolean): Theme {
  const base = dark ? DARK : LIGHT;
  const accentSoft = mix(base.card, accent, dark ? 0.32 : 0.1);
  return {
    ...base, dark, accent, onAccent: inkOn(accent), accentSoft,
    accentText: [accentSoft, base.page, base.card].reduce((color, on) => readable(color, on), accent),
    glassTint: vivid(accent, mix(base.card, dark ? '#FFFFFF' : '#000000', dark ? 0.13 : 0.085)),
  };
}

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 } as const;
export const radius = { s: 8, m: 14, full: 999 } as const;
export const MAX_WIDTH = 720;
export const HEADING = 'BricolageGrotesque_700Bold';
