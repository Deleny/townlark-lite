/** App-wide state: the town, the person's settings and their saved places. */
import { getLocales } from 'expo-localization';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { api } from '@/lib/api';
import { hasGlass } from '@/lib/glass';
import { isLanguage, translator, type Language, type Translate } from '@/lib/i18n';
import { load, save } from '@/lib/storage';
import { makeTheme, type Theme } from '@/lib/theme';
import type { Place, TownConfig } from '@/lib/types';
import { useRemote, type Remote } from '@/lib/useRemote';

export type Appearance = 'auto' | 'light' | 'dark';
type Preferences = { appearance: Appearance; language: Language | 'auto'; glass: boolean };

type AppState = {
  ready: boolean;
  town: Remote<TownConfig>;
  theme: Theme;
  /** Liquid Glass is wanted, and this device can show it. */
  glass: boolean;
  t: Translate;
  language: Language;
  preferences: Preferences;
  setPreferences: (change: Partial<Preferences>) => void;
  saved: Place[];
  isSaved: (slug: string) => boolean;
  toggleSaved: (place: Place) => void;
  refreshSaved: (place: Place) => void;
};

const Context = createContext<AppState | null>(null);
const DEFAULTS: Preferences = { appearance: 'auto', language: 'auto', glass: true };
const DEFAULT_ACCENT = '#0F6B66';

export const deviceLanguage = (): Language => {
  const codes = getLocales().map((locale) => locale.languageCode);
  return codes.find(isLanguage) ?? 'en';
};

/** Keeps only what lists need, so one saved place stays small. */
const toCard = (place: Place): Place => ({
  slug: place.slug, name: place.name, summary: place.summary, category: place.category, address: place.address,
  lat: place.lat, lng: place.lng, priceLevel: place.priceLevel, rating: place.rating, reviewCount: place.reviewCount,
  featured: place.featured, hours: place.hours, photo: place.photo, distanceKm: null,
  ...(place.art ? { art: place.art } : {}),
});

export function AppStateProvider({ children }: { children: ReactNode }) {
  const town = useRemote('config', api.config);
  const system = useColorScheme();
  const [preferences, setAll] = useState<Preferences>(DEFAULTS);
  const [saved, setSaved] = useState<Place[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    void Promise.all([load<Partial<Preferences>>('preferences'), load<Place[]>('saved')]).then(([prefs, places]) => {
      if (prefs) {
        setAll({
          appearance: prefs.appearance === 'light' || prefs.appearance === 'dark' ? prefs.appearance : 'auto',
          language: isLanguage(prefs.language) ? prefs.language : 'auto',
          glass: prefs.glass !== false,
        });
      }
      if (Array.isArray(places)) setSaved(places);
      setLoaded(true);
    });
  }, []);

  // Written only after the first read, so an early render cannot wipe what is stored.
  useEffect(() => {
    if (loaded) void save('preferences', preferences);
  }, [loaded, preferences]);
  useEffect(() => {
    if (loaded) void save('saved', saved);
  }, [loaded, saved]);

  const setPreferences = useCallback((change: Partial<Preferences>) => setAll((old) => ({ ...old, ...change })), []);
  const toggleSaved = useCallback(
    (place: Place) =>
      setSaved((old) =>
        old.some((item) => item.slug === place.slug)
          ? old.filter((item) => item.slug !== place.slug)
          : [toCard(place), ...old],
      ),
    [],
  );
  const refreshSaved = useCallback(
    (place: Place) =>
      setSaved((old) =>
        old.some((item) => item.slug === place.slug)
          ? old.map((item) => (item.slug === place.slug ? toCard(place) : item))
          : old,
      ),
    [],
  );

  const language = preferences.language === 'auto' ? deviceLanguage() : preferences.language;
  const dark = preferences.appearance === 'auto' ? system === 'dark' : preferences.appearance === 'dark';
  const glass = hasGlass && preferences.glass;
  const accent = town.data?.accent ?? DEFAULT_ACCENT;
  const theme = useMemo(() => makeTheme(accent, dark), [accent, dark]);
  const t = useMemo(() => translator(language), [language]);
  const slugs = useMemo(() => new Set(saved.map((place) => place.slug)), [saved]);

  const value = useMemo<AppState>(
    () => ({
      ready: loaded, town, theme, glass, t, language, preferences, setPreferences, saved,
      isSaved: (slug) => slugs.has(slug), toggleSaved, refreshSaved,
    }),
    [loaded, town, theme, glass, t, language, preferences, setPreferences, saved, slugs, toggleSaved, refreshSaved],
  );
  return <Context value={value}>{children}</Context>;
}

export function useApp(): AppState {
  const value = use(Context);
  if (!value) throw new Error('useApp needs an AppStateProvider above it');
  return value;
}
