import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Cover } from '@/components/Cover';
import { Rating, SaveButton, Status } from '@/components/places';
import { OfflineNotice } from '@/components/Screen';
import { Button, Failed, Icon, IconButton, Loading, Message, Txt, type IconName } from '@/components/ui';
import { api } from '@/lib/api';
import { DAYS, formatRanges, townTime } from '@/lib/hours';
import * as links from '@/lib/links';
import { MAX_WIDTH, radius, space } from '@/lib/theme';
import type { PlaceDetail, Review } from '@/lib/types';
import { useRemote } from '@/lib/useRemote';
import { useApp } from '@/state/AppState';

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

export default function PlaceScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { theme, t, saved, refreshSaved } = useApp();
  const { top, bottom } = useSafeAreaInsets();
  const place = useRemote(slug ? `place:${slug}` : null, () => api.place(slug));

  // Keep the saved copy in step with the latest details.
  useEffect(() => {
    if (place.data && !place.offline) refreshSaved(place.data);
  }, [place.data, place.offline, refreshSaved]);

  const kept = saved.find((item) => item.slug === slug);
  const page = [styles.page, { backgroundColor: theme.page }];
  const back = (
    <View style={[styles.floating, { top: top + space.s }]}>
      <IconButton icon="arrow-back" label={t('state.back')} onPress={goBack} floating />
      {place.data ?? kept ? <SaveButton place={(place.data ?? kept)!} floating /> : null}
    </View>
  );

  if (!place.data) {
    return (
      <View style={page}>
        {place.error?.status === 404 ? (
          <Message icon="help-circle-outline" title={t('place.gone')} action={<Button label={t('state.back')} onPress={goBack} />} />
        ) : place.error ? <Failed onRetry={place.reload} /> : <Loading />}
        {back}
      </View>
    );
  }
  return (
    <View style={page}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: bottom + space.xxl }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={place.reload} tintColor={theme.accentText} progressViewOffset={top} />}>
        <Details place={place.data} offline={place.offline} />
      </ScrollView>
      {back}
    </View>
  );
}

function Details({ place, offline }: { place: PlaceDetail; offline: boolean }) {
  const { theme, t, town } = useApp();
  const today = townTime(town.data?.timezone ?? 'UTC').day;
  const point = place.lat != null && place.lng != null ? { lat: place.lat, lng: place.lng } : null;
  const actions: { icon: IconName; label: string; run: () => void }[] = [
    ...(place.phone ? [{ icon: 'call' as const, label: t('place.call'), run: () => void links.call(place.phone) }] : []),
    ...(point ? [{ icon: 'navigate' as const, label: t('place.directions'), run: () => void links.open(links.directionsUrl(point, place.name)) }] : []),
    ...(place.website ? [{ icon: 'globe-outline' as const, label: t('place.website'), run: () => void links.open(place.website) }] : []),
    ...(place.email ? [{ icon: 'mail-outline' as const, label: t('place.email'), run: () => void links.email(place.email) }] : []),
    { icon: 'share-outline', label: t('place.share'), run: () => void links.sharePlace(place.name, place.shareUrl) },
  ];

  return (
    <>
      <Photos place={place} />
      <View style={styles.body}>
        <OfflineNotice show={offline} />
        <View style={styles.tight}>
          <Txt kind="small">{place.category.name}{place.featured ? ` · ${t('place.featured')}` : ''}</Txt>
          <Txt kind="title">{place.name}</Txt>
          <View style={styles.facts}>
            <Rating place={place} />
            {place.priceLevel ? <Price level={place.priceLevel} /> : null}
            <Status hours={place.hours} />
          </View>
        </View>

        <View style={styles.actions}>
          {actions.map(({ icon, label, run }, index) => (
            <Button key={label} icon={icon} label={label} onPress={run} quiet={index > 0} style={styles.action} />
          ))}
        </View>

        {place.description || place.summary ? (
          <Block title={t('place.about')}>
            <Txt>{place.description || place.summary}</Txt>
            {place.tags.length ? (
              <View style={styles.tags}>
                {place.tags.map((tag) => (
                  <View key={tag} style={[styles.tag, { backgroundColor: theme.accentSoft }]}><Txt kind="small" color={theme.accentText}>{tag}</Txt></View>
                ))}
              </View>
            ) : null}
          </Block>
        ) : null}

        <Block title={t('place.hours')}>
          {Object.keys(place.hours).length ? DAYS.map((day) => (
            <View key={day} style={styles.hours}>
              <Txt kind={day === today ? 'strong' : 'body'}>{t(`day.${day}`)}</Txt>
              <Txt kind={day === today ? 'strong' : 'body'} color={place.hours[day]?.length ? theme.ink : theme.soft} style={styles.right}>
                {formatRanges(place.hours[day], t('place.closed'), t('place.allDay'))}
              </Txt>
            </View>
          )) : <Txt color={theme.soft}>{t('place.noHours')}</Txt>}
        </Block>

        {place.address ? <Block title={t('place.address')}><Txt selectable>{place.address}</Txt></Block> : null}
        <Reviews place={place} />
      </View>
    </>
  );
}

function Photos({ place }: { place: PlaceDetail }) {
  const { t } = useApp();
  const { width: windowWidth } = useWindowDimensions();
  const width = Math.min(windowWidth, MAX_WIDTH);
  const [index, setIndex] = useState(0);
  if (place.photos.length < 2) return <Cover place={place} photo={place.photos[0] ?? place.photo} full style={[styles.photo, { width }]} />;
  return (
    <View style={[styles.photo, { width }]}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={64}
        onScroll={(event) => setIndex(Math.round(event.nativeEvent.contentOffset.x / width))}>
        {place.photos.map((photo) => <Cover key={photo.url} place={place} photo={photo} full style={{ width, height: 280 }} />)}
      </ScrollView>
      <View style={styles.counter} accessible aria-label={t('place.photo', { n: index + 1, total: place.photos.length })}>
        <Txt kind="small" color="#FFFFFF">{index + 1} / {place.photos.length}</Txt>
      </View>
    </View>
  );
}

function Price({ level }: { level: number }) {
  const { theme, t } = useApp();
  return (
    <Txt kind="small" aria-label={t('place.price', { n: level })}>
      <Txt kind="small" color={theme.ink}>{'$'.repeat(level)}</Txt>{'$'.repeat(4 - level)}
    </Txt>
  );
}

function Reviews({ place }: { place: PlaceDetail }) {
  const { theme, t } = useApp();
  return (
    <Block title={t('place.reviews')}>
      {place.reviews.length ? place.reviews.map((review) => <ReviewItem key={review.id} review={review} />) : (
        <Txt color={theme.soft}>{t('place.noReviews')}</Txt>
      )}
    </Block>
  );
}

function ReviewItem({ review }: { review: Review }) {
  const { theme, t, language } = useApp();
  const date = new Date(`${review.createdAt}T12:00:00`).toLocaleDateString(language, { year: 'numeric', month: 'short', day: 'numeric' });
  return (
    <View style={[styles.review, { borderColor: theme.line }]}>
      <View style={styles.reviewHead}>
        <Txt kind="strong" style={styles.grow}>{review.author}</Txt>
        <View style={styles.stars} accessible aria-label={t('rating.stars', { n: review.rating })}>
          {[1, 2, 3, 4, 5].map((n) => <Icon key={n} name={n <= review.rating ? 'star' : 'star-outline'} size={14} color={theme.star} />)}
        </View>
      </View>
      {review.body ? <Txt>{review.body}</Txt> : null}
      <Txt kind="small">{date}</Txt>
    </View>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <View style={styles.block}><Txt kind="heading">{title}</Txt>{children}</View>;
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  floating: { position: 'absolute', left: space.m, right: space.m, flexDirection: 'row', justifyContent: 'space-between' },
  photo: { height: 280, alignSelf: 'center', overflow: 'hidden' },
  counter: { position: 'absolute', right: space.m, bottom: space.m, backgroundColor: 'rgba(0,0,0,0.65)', borderRadius: radius.full, paddingHorizontal: space.m, paddingVertical: 2 },
  body: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', padding: space.l, gap: space.xl },
  tight: { gap: space.xs },
  facts: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.m, rowGap: 2 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  action: { flexGrow: 1, flexBasis: '46%' },
  block: { gap: space.m },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  tag: { borderRadius: radius.full, paddingHorizontal: space.m, paddingVertical: space.xs },
  hours: { flexDirection: 'row', justifyContent: 'space-between', gap: space.l },
  right: { flexShrink: 1, textAlign: 'right' },
  review: { borderTopWidth: 1, paddingTop: space.m, gap: space.xs },
  reviewHead: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  stars: { flexDirection: 'row', gap: 1 },
  grow: { flex: 1 },
});
