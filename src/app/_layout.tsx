import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';

import { HEADING } from '@/lib/theme';
import { AppStateProvider, useApp } from '@/state/AppState';

void SplashScreen.preventAutoHideAsync();

export { ErrorBoundary } from 'expo-router';

// Opened from a link, a place still has the home screen behind it.
export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  return (
    <AppStateProvider>
      <Screens />
    </AppStateProvider>
  );
}

function Screens() {
  const { ready, theme, t } = useApp();
  const [fontLoaded, fontFailed] = useFonts({ [HEADING]: BricolageGrotesque_700Bold });
  const show = ready && (fontLoaded || fontFailed !== null);

  useEffect(() => {
    if (show) void SplashScreen.hideAsync();
  }, [show]);
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(theme.page);
  }, [theme.page]);

  if (!show) return null;
  const base = theme.dark ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider
      value={{ ...base, colors: { ...base.colors, primary: theme.accentText, background: theme.page, card: theme.page, text: theme.ink, border: theme.line } }}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerTitleStyle: { fontFamily: HEADING }, headerShadowVisible: false, headerBackTitle: t('state.back') }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="place/[slug]" options={{ headerShown: false }} />
      </Stack>
    </ThemeProvider>
  );
}
