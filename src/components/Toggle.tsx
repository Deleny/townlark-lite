import { Switch } from 'react-native';

import { useApp } from '@/state/AppState';

/** The system's own switch. */
export function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  const { theme } = useApp();
  return <Switch aria-label={label} value={on} onValueChange={onChange} trackColor={{ true: theme.accent, false: undefined }} />;
}
