import { NativeTabs } from 'expo-router/native-tabs';

import { useApp } from '@/state/AppState';

import { PlainTabs, TABS } from './tabs';

/** With Liquid Glass on, iOS draws its own tab bar: the glass, the lens you can drag and the tint inside it all come from the system. */
export default function AppTabs() {
  const { theme, t, glass } = useApp();
  if (!glass) return <PlainTabs />;
  return (
    <NativeTabs tintColor={theme.accentText}>
      {TABS.map(({ name, label, symbol }) => (
        <NativeTabs.Trigger key={name} name={name}>
          <NativeTabs.Trigger.Icon sf={symbol} />
          <NativeTabs.Trigger.Label>{t(label)}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
