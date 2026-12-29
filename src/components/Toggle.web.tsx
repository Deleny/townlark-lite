import { Pressable, StyleSheet, View } from 'react-native';

import { useApp } from '@/state/AppState';

/** A switch in the shape iOS 26 uses, because browsers have none. */
export function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  const { theme } = useApp();
  return (
    <Pressable
      role="switch" aria-label={label} aria-checked={on} hitSlop={10} onPress={() => onChange(!on)}
      style={[styles.track, { backgroundColor: on ? theme.accent : theme.dark ? '#46504C' : '#DADBD4' }]}>
      <View style={[styles.knob, { transform: [{ translateX: on ? 22 : 0 }] }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: { width: 64, height: 28, borderRadius: 14, padding: 2, transitionProperty: 'background-color', transitionDuration: '220ms' } as object,
  knob: {
    width: 38, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF', boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
    transitionProperty: 'transform', transitionDuration: '260ms', transitionTimingFunction: 'cubic-bezier(.3,1.35,.5,1)',
  } as object,
});
