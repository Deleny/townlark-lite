import { GlassView } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { useApp } from '@/state/AppState';

/** A round button face in the system's Liquid Glass. It answers the finger by itself. */
export function GlassSurface({ children }: { children: ReactNode }) {
  const { theme } = useApp();
  return <GlassView isInteractive colorScheme={theme.dark ? 'dark' : 'light'} style={styles.face}>{children}</GlassView>;
}

const styles = StyleSheet.create({ face: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' } });
