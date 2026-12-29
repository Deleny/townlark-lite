/** The small building blocks every screen uses. */
import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type TextProps, type ViewStyle } from 'react-native';

import { HEADING, radius, space } from '@/lib/theme';
import { useApp } from '@/state/AppState';

import { GlassSurface } from './GlassSurface';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** Category icons are names in places.json, so an unknown one must not break the screen. */
export const safeIcon = (name: string, fallback: IconName = 'pricetag'): IconName =>
  name in Ionicons.glyphMap ? (name as IconName) : fallback;

export function Icon({ name, size = 22, color }: { name: IconName; size?: number; color?: string }) {
  const { theme } = useApp();
  return <Ionicons name={name} size={size} color={color ?? theme.ink} aria-hidden />;
}

type Kind = 'title' | 'heading' | 'strong' | 'body' | 'small';

export function Txt({ kind = 'body', color, style, ...rest }: TextProps & { kind?: Kind; color?: string }) {
  const { theme } = useApp();
  const heading = kind === 'title' || kind === 'heading';
  return (
    <Text
      {...(heading ? { role: 'heading' as const } : {})}
      {...rest}
      style={[text[kind], { color: color ?? (kind === 'small' ? theme.soft : theme.ink) }, style]}
    />
  );
}

export function Button({
  label, onPress, icon, quiet = false, busy = false, style,
}: { label: string; onPress: () => void; icon?: IconName; quiet?: boolean; busy?: boolean; style?: ViewStyle }) {
  const { theme } = useApp();
  const color = quiet ? theme.accentText : theme.onAccent;
  return (
    <Pressable
      role="button"
      aria-busy={busy}
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: quiet ? theme.accentSoft : theme.accent, opacity: busy ? 0.7 : pressed ? 0.8 : 1 },
        style,
      ]}>
      {busy ? <ActivityIndicator color={color} /> : icon ? <Icon name={icon} size={20} color={color} /> : null}
      <Txt kind="strong" color={color} style={styles.shrink}>{label}</Txt>
    </Pressable>
  );
}

export function IconButton({
  icon, label, onPress, color, selected, filled = false, floating = false,
}: { icon: IconName; label: string; onPress: () => void; color?: string; selected?: boolean; filled?: boolean; floating?: boolean }) {
  const { theme, glass } = useApp();
  const face = <Icon name={icon} color={color ?? theme.ink} />;
  // Glass is for controls that float above the page. A button that scrolls with its card stays plain.
  const onGlass = floating && glass;
  return (
    <Pressable
      role="button"
      aria-label={label}
      {...(selected === undefined ? {} : { 'aria-pressed': selected, accessibilityState: { selected } })}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        // Glass turns invisible inside anything see-through, so it grows under the finger instead of fading.
        onGlass ? { transform: [{ scale: pressed && Platform.OS === 'web' ? 1.1 : 1 }] } : [(filled || floating) && { backgroundColor: theme.card }, { opacity: pressed ? 0.6 : 1 }],
      ]}>
      {onGlass ? <GlassSurface>{face}</GlassSurface> : face}
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, icon }: { label: string; selected: boolean; onPress: () => void; icon?: IconName }) {
  const { theme } = useApp();
  const color = selected ? theme.onAccent : theme.ink;
  return (
    <Pressable
      role="button"
      aria-pressed={selected}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: selected ? theme.accent : theme.card, borderColor: selected ? theme.accent : theme.line, opacity: pressed ? 0.7 : 1 },
      ]}>
      {icon ? <Icon name={icon} size={17} color={color} /> : null}
      <Text style={[text.small, styles.chipText, { color }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, help, error, multiline, ...rest }: TextInputProps & { label: string; help?: string; error?: string | null }) {
  const { theme } = useApp();
  return (
    <View style={styles.field}>
      <Txt kind="strong">{label}</Txt>
      <TextInput
        aria-label={label}
        placeholderTextColor={theme.soft}
        multiline={multiline}
        {...rest}
        style={[
          text.body, styles.input,
          { color: theme.ink, backgroundColor: theme.card, borderColor: error ? theme.bad : theme.line },
          multiline && styles.multiline,
        ]}
      />
      {error ? <Txt role="alert" kind="small" color={theme.bad}>{error}</Txt> : help ? <Txt kind="small">{help}</Txt> : null}
    </View>
  );
}

export function Notice({ icon, children, bad = false }: { icon: IconName; children: ReactNode; bad?: boolean }) {
  const { theme } = useApp();
  const color = bad ? theme.bad : theme.accentText;
  return (
    <View role={bad ? 'alert' : 'status'} style={[styles.notice, { backgroundColor: bad ? theme.card : theme.accentSoft, borderColor: bad ? theme.bad : theme.accentSoft }]}>
      <Icon name={icon} size={20} color={color} />
      <Txt color={color} style={styles.shrink}>{children}</Txt>
    </View>
  );
}

/** A full-screen message: empty lists, failures and thank-you pages. */
export function Message({ icon, title, body, action }: { icon: IconName; title: string; body?: string; action?: ReactNode }) {
  const { theme } = useApp();
  return (
    <View style={styles.message}>
      <View style={[styles.messageIcon, { backgroundColor: theme.accentSoft }]}><Icon name={icon} size={34} color={theme.accentText} /></View>
      <Txt kind="heading" style={styles.center}>{title}</Txt>
      {body ? <Txt color={theme.soft} style={styles.center}>{body}</Txt> : null}
      {action}
    </View>
  );
}

export function Loading() {
  const { theme, t } = useApp();
  return <View style={styles.message}><ActivityIndicator size="large" color={theme.accentText} aria-label={t('state.loading')} /></View>;
}

export function Failed({ onRetry }: { onRetry: () => void }) {
  const { t } = useApp();
  return <Message icon="cloud-offline-outline" title={t('state.failed')} body={t('state.failedHelp')} action={<Button label={t('state.retry')} onPress={onRetry} />} />;
}

export const text = StyleSheet.create({
  title: { fontFamily: HEADING, fontSize: 30, lineHeight: 36 },
  heading: { fontFamily: HEADING, fontSize: 21, lineHeight: 27 },
  strong: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 24 },
  small: { fontSize: 14, lineHeight: 20 },
});

const styles = StyleSheet.create({
  button: { minHeight: 48, borderRadius: radius.m, paddingHorizontal: space.l, paddingVertical: space.m, flexDirection: 'row', gap: space.s, alignItems: 'center', justifyContent: 'center' },
  iconButton: { width: 44, height: 44, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  chip: { minHeight: 44, borderRadius: radius.full, borderWidth: 1, paddingHorizontal: space.l, flexDirection: 'row', gap: 6, alignItems: 'center' },
  chipText: { fontWeight: '600' },
  field: { gap: 6 },
  input: { minHeight: 48, borderWidth: 1, borderRadius: radius.m, paddingHorizontal: space.m, paddingVertical: space.m },
  multiline: { minHeight: 120, textAlignVertical: 'top' },
  notice: { flexDirection: 'row', gap: space.s, alignItems: 'center', borderWidth: 1, borderRadius: radius.m, padding: space.m },
  message: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: space.m, padding: space.xxl, minHeight: 320 },
  messageIcon: { width: 76, height: 76, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  shrink: { flexShrink: 1 },
});
