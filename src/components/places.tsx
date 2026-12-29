/** How a place looks in lists. */
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { formatDistance } from '@/lib/geo';
import { openStatus, townTime } from '@/lib/hours';
import type { Translate } from '@/lib/i18n';
import { radius, space } from '@/lib/theme';
import type { Hours, Place } from '@/lib/types';
import { useApp } from '@/state/AppState';

import { Cover } from './Cover';
import { Icon, IconButton, Txt } from './ui';

export const openPlace = (slug: string) => router.push({ pathname: '/place/[slug]', params: { slug } });

export function statusText(hours: Hours, timezone: string, t: Translate, now?: Date): { open: boolean; label: string } | null {
  if (!Object.keys(hours).length) return null;
  const at = townTime(timezone, now);
  const status = openStatus(hours, at);
  if (status.open) return { open: true, label: status.until ? t('status.until', { time: status.until }) : t('status.open') };
  if (!status.next) return { open: false, label: t('status.closed') };
  const { day, time, today } = status.next;
  return { open: false, label: today ? t('status.opensToday', { time }) : t('status.opensDay', { day: t(`day.${day}`), time }) };
}

export function Status({ hours }: { hours: Hours }) {
  const { theme, t, town } = useApp();
  const status = statusText(hours, town.data?.timezone ?? 'UTC', t);
  if (!status) return null;
  return <Txt kind="small" color={status.open ? theme.good : theme.soft} style={styles.bold}>{status.label}</Txt>;
}

export function Rating({ place }: { place: Place }) {
  const { theme, t } = useApp();
  if (!place.reviewCount) return <Txt kind="small">{t('rating.new')}</Txt>;
  const label = t.count('rating.summary', place.reviewCount, { rating: place.rating.toFixed(1) });
  return (
    <View style={styles.line} accessible aria-label={label}>
      <Icon name="star" size={14} color={theme.star} />
      <Txt kind="small" color={theme.ink} style={styles.bold}>{place.rating.toFixed(1)}</Txt>
      <Txt kind="small">({place.reviewCount})</Txt>
    </View>
  );
}

export function SaveButton({ place, filled, floating }: { place: Place; filled?: boolean; floating?: boolean }) {
  const { theme, t, isSaved, toggleSaved } = useApp();
  const saved = isSaved(place.slug);
  return (
    <IconButton
      icon={saved ? 'heart' : 'heart-outline'}
      color={saved ? theme.bad : theme.ink}
      label={t(saved ? 'place.unsave' : 'place.save')}
      selected={saved}
      filled={filled}
      floating={floating}
      onPress={() => toggleSaved(place)}
    />
  );
}

/** One line in a list: picture, name, what it is, whether it is open. */
export function PlaceRow({ place }: { place: Place }) {
  const { theme, t, town } = useApp();
  const distance = place.distanceKm == null ? '' : formatDistance(place.distanceKm, town.data?.distanceUnit ?? 'km');
  return (
    <View style={[styles.row, { backgroundColor: theme.card, borderColor: theme.line }]}>
      <Pressable role="link" aria-label={place.name} onPress={() => openPlace(place.slug)} style={({ pressed }) => [styles.rowMain, { opacity: pressed ? 0.7 : 1 }]}>
        <Cover place={place} style={styles.rowPicture} />
        <View style={styles.rowText}>
          <Txt kind="strong" numberOfLines={1}>{place.name}</Txt>
          <Txt kind="small" numberOfLines={2}>{place.summary || place.address}</Txt>
          <View style={styles.facts}>
            <Rating place={place} />
            {distance ? <Txt kind="small" color={theme.ink}>{distance}</Txt> : null}
            <Status hours={place.hours} />
            {place.featured ? <Txt kind="small" color={theme.accentText} style={styles.bold}>{t('place.featured')}</Txt> : null}
          </View>
        </View>
      </Pressable>
      <SaveButton place={place} />
    </View>
  );
}

/** A wide card for the rows on the home screen that scroll sideways. */
export function PlaceCard({ place }: { place: Place }) {
  const { theme } = useApp();
  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.line }]}>
      <Pressable role="link" aria-label={place.name} onPress={() => openPlace(place.slug)} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
        <Cover place={place} style={styles.cardPicture} />
        <View style={styles.cardText}>
          <Txt kind="strong" numberOfLines={1}>{place.name}</Txt>
          <Txt kind="small" numberOfLines={1}>{place.category.name}</Txt>
          <View style={styles.facts}><Rating place={place} /><Status hours={place.hours} /></View>
        </View>
      </Pressable>
      <View style={styles.cardSave}><SaveButton place={place} filled /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  bold: { fontWeight: '600' },
  line: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  facts: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.m, rowGap: 2, alignItems: 'center', marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: radius.m, paddingRight: space.xs },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', minWidth: 0 },
  rowPicture: { width: 92, alignSelf: 'stretch', minHeight: 104, borderTopLeftRadius: radius.m - 1, borderBottomLeftRadius: radius.m - 1 },
  rowText: { flex: 1, minWidth: 0, paddingVertical: space.m, paddingLeft: space.m, gap: 2 },
  card: { width: 260, borderWidth: 1, borderRadius: radius.m, overflow: 'hidden' },
  cardPicture: { width: '100%', height: 150 },
  cardText: { padding: space.m, gap: 2 },
  cardSave: { position: 'absolute', top: space.s, right: space.s },
});
