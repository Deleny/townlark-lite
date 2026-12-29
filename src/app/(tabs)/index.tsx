import { router } from 'expo-router';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { PlaceCard, PlaceRow } from '@/components/places';
import { OfflineNotice, Screen } from '@/components/Screen';
import { Failed, Icon, Loading, safeIcon, Txt } from '@/components/ui';
import { api } from '@/lib/api';
import { inkOn } from '@/lib/color';
import { radius, space } from '@/lib/theme';
import type { Sort } from '@/lib/types';
import { useRemote } from '@/lib/useRemote';
import { useBarSpace } from '@/lib/useBarSpace';
import { useApp } from '@/state/AppState';

type ExploreParams = { category?: string; sort?: Sort; open?: '1'; focus?: '1' };
const explore = (params: ExploreParams) =>
  router.navigate({ pathname: '/explore', params: { category: '', sort: '', open: '', focus: '', at: String(Date.now()), ...params } });

export default function Home() {
  const { theme, t, town } = useApp();
  const { list } = useBarSpace();
  const categories = useRemote('categories', api.categories);
  const featured = useRemote('home:featured', () => api.places({ featured: true, perPage: 10 }));
  const top = useRemote('home:top', () => api.places({ sort: 'rating', perPage: 6 }));

  const reload = () => [town, categories, featured, top].forEach((part) => part.reload());
  const parts = [town, categories, top];

  if (parts.some((part) => part.error)) return <Screen><Failed onRetry={reload} /></Screen>;
  if (!town.data || !categories.data || !top.data) return <Screen><Loading /></Screen>;

  return (
    <Screen>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: space.xxl + list }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={reload} tintColor={theme.accentText} />}>
        <View style={styles.block}>
          <Txt kind="title">{town.data.townName}</Txt>
          <Txt color={theme.soft}>{town.data.tagline}</Txt>
          <Pressable
            role="button"
            onPress={() => explore({ focus: '1' })}
            style={({ pressed }) => [styles.search, { backgroundColor: theme.card, borderColor: theme.line, opacity: pressed ? 0.7 : 1 }]}>
            <Icon name="search" size={20} color={theme.soft} />
            <Txt color={theme.soft}>{t('home.search')}</Txt>
          </Pressable>
          <OfflineNotice show={parts.some((part) => part.offline)} />
        </View>

        <Section title={t('home.categories')}>
          <View style={styles.categories}>
            {categories.data.map((category) => (
              <Pressable
                key={category.slug}
                role="button"
                onPress={() => explore({ category: category.slug })}
                style={({ pressed }) => [styles.category, { backgroundColor: theme.card, borderColor: theme.line, opacity: pressed ? 0.7 : 1 }]}>
                <View style={[styles.categoryIcon, { backgroundColor: category.color }]}>
                  <Icon name={safeIcon(category.icon)} size={20} color={inkOn(category.color)} />
                </View>
                <View style={styles.categoryText}>
                  <Txt kind="strong" numberOfLines={2}>{category.name}</Txt>
                  <Txt kind="small">{t.count('explore.results', category.count ?? 0)}</Txt>
                </View>
              </Pressable>
            ))}
          </View>
        </Section>

        {featured.data?.items.length ? (
          <Section title={t('home.featured')}>
            <FlatList
              horizontal
              data={featured.data.items}
              keyExtractor={(place) => place.slug}
              renderItem={({ item }) => <PlaceCard place={item} />}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.cards}
            />
          </Section>
        ) : null}

        <Section title={t('home.top')} action={t('home.seeAll')} onAction={() => explore({ sort: 'rating' })}>
          <View style={styles.list}>{top.data.items.map((place) => <PlaceRow key={place.slug} place={place} />)}</View>
        </Section>
      </ScrollView>
    </Screen>
  );
}

function Section({ title, action, onAction, children }: { title: string; action?: string; onAction?: () => void; children: React.ReactNode }) {
  const { theme } = useApp();
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <Txt kind="heading" style={styles.grow}>{title}</Txt>
        {action ? (
          <Pressable role="button" onPress={onAction} hitSlop={12}><Txt kind="strong" color={theme.accentText}>{action}</Txt></Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { padding: space.l, gap: space.s },
  search: { flexDirection: 'row', alignItems: 'center', gap: space.s, minHeight: 50, borderWidth: 1, borderRadius: radius.m, paddingHorizontal: space.l, marginTop: space.s },
  section: { marginTop: space.l, gap: space.m },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: space.l },
  grow: { flex: 1 },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s, paddingHorizontal: space.l },
  category: { flexGrow: 1, flexBasis: '46%', minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: space.m, borderWidth: 1, borderRadius: radius.m, padding: space.m },
  categoryIcon: { width: 40, height: 40, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  categoryText: { flex: 1, minWidth: 0 },
  cards: { paddingHorizontal: space.l, gap: space.m },
  list: { gap: space.s, paddingHorizontal: space.l },
});
