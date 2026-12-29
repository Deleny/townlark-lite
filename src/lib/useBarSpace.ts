import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '@/state/AppState';

import { BAR_HEIGHT } from './lens';

/** The gap between the floating bar and the edge of the page. */
export const barGap = (bottom: number): number => Math.max(20, bottom);

/**
 * Room to leave under a list, so its last row can be scrolled clear of the floating glass bar.
 * On iOS the system adds this itself (contentInsetAdjustmentBehavior), so there it is only for what does not scroll.
 */
export function useBarSpace(): { list: number; fixed: number } {
  const { glass } = useApp();
  const { bottom } = useSafeAreaInsets();
  if (!glass) return { list: 0, fixed: 0 };
  if (Platform.OS === 'web') return { list: BAR_HEIGHT + barGap(bottom), fixed: BAR_HEIGHT + barGap(bottom) + 10 };
  return { list: 0, fixed: bottom };
}
