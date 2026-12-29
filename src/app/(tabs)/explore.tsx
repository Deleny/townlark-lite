import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { FlatList, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { PlaceRow } from '@/components/places';
import { OfflineNotice, Screen } from '@/components/Screen';
import { Button, Chip, Failed, Icon, IconButton, Loading, Message, Notice, safeIcon, text, Txt } from '@/components/ui';
import { api } from '@/lib/api';
import { whereAmI } from '@/lib/location';
import { radius, space } from '@/lib/theme';
import type { Coords, Sort } from '@/lib/types';
import { usePlaces } from '@/lib/usePlaces';
import { useRemote } from '@/lib/useRemote';
import { useBarSpace } from '@/lib/useBarSpace';
import { useApp } from '@/state/AppState';

const SORTS = { rating: 'explore.rated', name: 'explore.az', newest: 'explore.newest' } as const;
const isSort = (value: unknown): value is Sort => typeof value === 'string' && value in SORTS;

export default function Explore() {
  const { theme, t } = useApp();
  const params = useLocalSearchParams<{ category?: string; sort?: string; open?: string; focus?: string; at?: string }>();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const [typed, setTyped] = useState('');
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [openNow, setOpenNow] = useState(false);
  const [sort, setSort] = useState<Sort>('recommended');
  const [near, setNear] = useState<Coords | null>(null);
  const [problem, setProblem] = useState<'denied' | 'failed' | null>(null);
  const categories = useRemote('categories', api.categories);

  const reset = () => {
    setTyped('');
    setQ('');
    setCategory('');
    setOpenNow(false);
    setSort('recommended');
    setNear(null);
    setProblem(null);
  };

  // Links from the home screen carry `at`, so the same link works twice.
  useEffect(() => {
    if (!params.at) return;
    reset();
    setCategory(params.category ?? '');
    setOpenNow(params.open === '1');
    if (isSort(params.sort)) setSort(params.sort);
    if (params.focus === '1') input.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.at]);

  // Search a moment after the last key, not on every key.
  useEffect(() => {
    const timer = setTimeout(() => setQ(typed.trim()), 300);
    return () => clearTimeout(timer);
  }, [typed]);

  const query = useMemo(
    () => ({ q, category, openNow, sort: near ? ('distance' as const) : sort, near }),
    [q, category, openNow, sort, near],
  );
  const places = usePlaces(query);
  const { list } = useBarSpace();

  const toggleNear = async () => {
    setProblem(null);
    if (near) return setNear(null);
    const found = await whereAmI();
    if (typeof found === 'string') setProblem(found);
    else setNear(found);
  };
  const pickSort = (value: Sort) => {
    setNear(null);
    setSort((old) => (old === value ? 'recommended' : value));
  };

  const head = (
    <View style={styles.head}>
      {problem ? <Notice icon="location-outline" bad>{t(problem === 'denied' ? 'location.off' : 'location.failed')}</Notice> : null}
      <OfflineNotice show={places.offline} />
      {places.data ? <Txt kind="small" role="status">{t.count('explore.results', places.total)}</Txt> : null}
    </View>
  );

  return (
    <Screen title={t('explore.title')}>
      <View style={[styles.search, { backgroundColor: theme.card, borderColor: focused ? theme.accentText : theme.line }]}>
        <Icon name="search" size={20} color={theme.soft} />
        <TextInput
          ref={input}
          value={typed}
          onChangeText={setTyped}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSubmitEditing={() => setQ(typed.trim())}
          placeholder={t('home.search')}
          aria-label={t('home.search')}
          placeholderTextColor={theme.soft}
          returnKeyType="search"
          autoCorrect={false}
          style={[text.body, styles.input, { color: theme.ink }]}
        />
        {typed ? <IconButton icon="close-circle" label={t('explore.clear')} color={theme.soft} onPress={() => setTyped('')} /> : null}
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} keyboardShouldPersistTaps="handled">
          <Chip label={t('explore.open')} icon="time-outline" selected={openNow} onPress={() => setOpenNow(!openNow)} />
          <Chip label={t('explore.near')} icon="navigate-outline" selected={near !== null} onPress={() => void toggleNear()} />
          {(Object.keys(SORTS) as (keyof typeof SORTS)[]).map((key) => (
            <Chip key={key} label={t(SORTS[key])} selected={!near && sort === key} onPress={() => pickSort(key)} />
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} keyboardShouldPersistTaps="handled">
          <Chip label={t('explore.all')} selected={!category} onPress={() => setCategory('')} />
          {(categories.data ?? []).map((item) => (
            <Chip key={item.slug} label={item.name} icon={safeIcon(item.icon)} selected={category === item.slug} onPress={() => setCategory(category === item.slug ? '' : item.slug)} />
          ))}
        </ScrollView>
      </View>
      {places.error ? <Failed onRetry={places.reload} /> : places.loading ? <Loading /> : (
        <FlatList
          testID="places"
          data={places.items}
          keyExtractor={(place) => place.slug}
          renderItem={({ item }) => <PlaceRow place={item} />}
          ListHeaderComponent={head}
          ListEmptyComponent={
            <Message icon="search" title={t('explore.none')} body={t('explore.noneHelp')} action={<Button quiet label={t('explore.reset')} onPress={reset} />} />
          }
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={[styles.list, { paddingBottom: space.xxl + list }]}
          onEndReached={() => void places.loadMore()}
          onEndReachedThreshold={0.6}
          onRefresh={places.reload}
          refreshing={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: space.s, minHeight: 50, borderWidth: 2, borderRadius: radius.m, marginHorizontal: space.l, paddingLeft: space.l },
  // The whole box shows focus, so the browser's own outline is off.
  input: { flex: 1, minHeight: 48, minWidth: 0, outlineWidth: 0 },
  chips: { gap: space.s, paddingHorizontal: space.l, paddingTop: space.m },
  head: { gap: space.s, paddingTop: space.m },
  list: { gap: space.s, paddingHorizontal: space.l, paddingBottom: space.xxl, flexGrow: 1 },
});
