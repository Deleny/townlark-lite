import type { ReactNode } from 'react';
import { View } from 'react-native';

import { useApp } from '@/state/AppState';

import { GLASS_CSS, glassColors } from './glassStyles';

/** A round button face that looks like glass, for browsers. */
export function GlassSurface({ children }: { children: ReactNode }) {
  const { theme } = useApp();
  return (
    <>
      <style href="townlark-glass" precedence="default">{GLASS_CSS}</style>
      <div className="tl-button tl-glass tl-edge" style={glassColors(theme)} />
      <View>{children}</View>
    </>
  );
}
