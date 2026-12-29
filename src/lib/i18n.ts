/** Translations. To add a language, copy strings/en.ts, translate it and add it to `languages` below. */
import { en, type StringKey, type Strings } from './strings/en';
import { es } from './strings/es';
import { tr } from './strings/tr';

export const languages = {
  en: { name: 'English', strings: en as Strings },
  tr: { name: 'Türkçe', strings: tr },
  es: { name: 'Español', strings: es },
};

export type Language = keyof typeof languages;
export type Values = Record<string, string | number>;
export type Translate = ((key: StringKey, values?: Values) => string) & {
  /** Picks the ".one" or ".other" text, and fills in {n}. */
  count: (key: 'explore.results' | 'rating.summary', n: number, values?: Values) => string;
};

export const isLanguage = (value: unknown): value is Language => typeof value === 'string' && value in languages;

export function translator(language: Language): Translate {
  const { strings } = languages[language];
  const translate = (key: StringKey, values: Values = {}) =>
    strings[key].replace(/\{(\w+)\}/g, (whole, name: string) => (name in values ? String(values[name]) : whole));
  return Object.assign(translate, {
    count: (key: 'explore.results' | 'rating.summary', n: number, values: Values = {}) =>
      translate(`${key}.${n === 1 ? 'one' : 'other'}`, { ...values, n }),
  });
}
