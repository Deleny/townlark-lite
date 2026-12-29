import Constants from 'expo-constants';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { Toggle } from '@/components/Toggle';
import { Chip, Icon, Txt, type IconName } from '@/components/ui';
import { hasGlass } from '@/lib/glass';
import { languages, type Language } from '@/lib/i18n';
import { email } from '@/lib/links';
import { radius, space } from '@/lib/theme';
import { useBarSpace } from '@/lib/useBarSpace';
import { useApp, type Appearance } from '@/state/AppState';

const APPEARANCES: { value: Appearance; label: 'more.auto' | 'more.light' | 'more.dark' }[] = [
  { value: 'auto', label: 'more.auto' },
  { value: 'light', label: 'more.light' },
  { value: 'dark', label: 'more.dark' },
];

export default function More() {
  const { theme, t, town, preferences, setPreferences } = useApp();
  const { list } = useBarSpace();
  const info = town.data;
  return (
    <Screen title={t('more.title')}>
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[styles.content, { paddingBottom: space.l + list }]}>
        <View style={[styles.links, { backgroundColor: theme.card, borderColor: theme.line }]}>
          {info?.contactEmail ? <Row icon="mail-outline" label={t('more.contact')} onPress={() => void email(info.contactEmail)} /> : null}
        </View>
        <Choice title={t('more.appearance')}>
          {APPEARANCES.map(({ value, label }) => (
            <Chip key={value} label={t(label)} selected={preferences.appearance === value} onPress={() => setPreferences({ appearance: value })} />
          ))}
        </Choice>
        {hasGlass ? (
          <View style={[styles.setting, { backgroundColor: theme.card, borderColor: theme.line }]}>
            <View style={styles.grow}>
              <Txt kind="strong">Liquid Glass</Txt>
              <Txt kind="small">{t('more.glassHelp')}</Txt>
            </View>
            <Toggle label="Liquid Glass" on={preferences.glass} onChange={(glass) => setPreferences({ glass })} />
          </View>
        ) : null}
        <Choice title={t('more.language')}>
          <Chip label={t('more.auto')} selected={preferences.language === 'auto'} onPress={() => setPreferences({ language: 'auto' })} />
          {(Object.keys(languages) as Language[]).map((code) => (
            <Chip key={code} label={languages[code].name} selected={preferences.language === code} onPress={() => setPreferences({ language: code })} />
          ))}
        </Choice>
        <Txt kind="small">{t('more.version', { version: Constants.expoConfig?.version ?? '1.0.0' })}</Txt>
      </ScrollView>
    </Screen>
  );
}

function Row({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const { theme } = useApp();
  return (
    <Pressable role="button" onPress={onPress} style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}>
      <Icon name={icon} color={theme.accentText} />
      <Txt style={styles.grow}>{label}</Txt>
      <Icon name="chevron-forward" size={18} color={theme.soft} />
    </Pressable>
  );
}

function Choice({ title, children }: { title: string; children: ReactNode }) {
  return <View style={styles.choice}><Txt kind="heading">{title}</Txt><View style={styles.chips}>{children}</View></View>;
}

const styles = StyleSheet.create({
  content: { padding: space.l, gap: space.xl },
  links: { borderWidth: 1, borderRadius: radius.m, paddingHorizontal: space.l },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.m },
  setting: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: space.l, borderWidth: 1, borderRadius: radius.m, paddingHorizontal: space.l, paddingVertical: space.m },
  grow: { flex: 1 },
  choice: { gap: space.m },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
});
