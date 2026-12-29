import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { StringKey } from '@/lib/strings/en';
import { useApp } from '@/state/AppState';

import { Icon, type IconName } from './ui';

type Tab = { name: string; label: StringKey; icon: IconName; symbol: 'house.fill' | 'magnifyingglass' | 'heart.fill' | 'ellipsis' };

/** The tabs, in order. `symbol` is Apple's own icon, used by the system tab bar on iOS 26. */
export const TABS: Tab[] = [
  { name: 'index', label: 'tab.home', icon: 'home', symbol: 'house.fill' },
  { name: 'explore', label: 'tab.explore', icon: 'search', symbol: 'magnifyingglass' },
  { name: 'saved', label: 'tab.saved', icon: 'heart', symbol: 'heart.fill' },
  { name: 'more', label: 'tab.more', icon: 'ellipsis-horizontal', symbol: 'ellipsis' },
];

/** The plain tab bar. `tabBar` swaps in another bar and keeps the screens as they are. */
export function PlainTabs({ tabBar }: Pick<ComponentProps<typeof Tabs>, 'tabBar'>) {
  const { theme, t } = useApp();
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      {...(tabBar ? { tabBar } : {})}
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
