import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MAX_WIDTH, space } from '@/lib/theme';
import { useApp } from '@/state/AppState';

import { Notice, Txt } from './ui';

/** A tab screen: safe area at the top, a title, and a readable width on tablets and the web. */
export function Screen({ title, children }: { title?: string; children: ReactNode }) {
  const { theme } = useApp();
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.page, { backgroundColor: theme.page, paddingTop: top }]}>
      <View style={styles.inner}>
        {title ? <Txt kind="title" style={styles.title}>{title}</Txt> : null}
        {children}
      </View>
    </View>
  );
}

export function OfflineNotice({ show }: { show: boolean }) {
  const { t } = useApp();
  return show ? <Notice icon="cloud-offline-outline">{t('state.offline')}</Notice> : null;
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center' },
  inner: { flex: 1, width: '100%', maxWidth: MAX_WIDTH },
  title: { paddingHorizontal: space.l, paddingTop: space.l, paddingBottom: space.s },
});
