import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/ui';
import type { StringKey } from '@/lib/strings/en';
import { useApp } from '@/state/AppState';

const TABS: { name: string; label: StringKey; icon: IconName }[] = [
  { name: 'index', label: 'tab.home', icon: 'home' },
  { name: 'explore', label: 'tab.explore', icon: 'search' },
  { name: 'saved', label: 'tab.saved', icon: 'heart' },
  { name: 'more', label: 'tab.more', icon: 'ellipsis-horizontal' },
];

export default function TabsLayout() {
  const { theme, t } = useApp();
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.accentText,
        tabBarInactiveTintColor: theme.soft,
        // A little taller than the default, which cuts off letters like g and ş on the web.
        tabBarStyle: { height: 58 + bottom, backgroundColor: theme.card, borderTopColor: theme.line },
      }}>
      {TABS.map(({ name, label, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: t(label),
            tabBarIcon: ({ color, focused }) => (
              <Icon name={focused ? icon : (`${icon}-outline` as IconName)} color={String(color)} size={24} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
