import { useApp } from '@/state/AppState';

import { GlassTabBar } from './GlassTabBar';
import { PlainTabs } from './tabs';

export default function AppTabs() {
  const { glass } = useApp();
  return <PlainTabs {...(glass ? { tabBar: (props) => <GlassTabBar {...props} /> } : {})} />;
}
