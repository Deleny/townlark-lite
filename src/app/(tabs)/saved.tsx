import { router } from 'expo-router';
import { FlatList, StyleSheet } from 'react-native';

import { PlaceRow } from '@/components/places';
import { Screen } from '@/components/Screen';
import { Button, Message } from '@/components/ui';
import { space } from '@/lib/theme';
import { useBarSpace } from '@/lib/useBarSpace';
import { useApp } from '@/state/AppState';

export default function Saved() {
  const { t, saved } = useApp();
  const { list } = useBarSpace();
  return (
    <Screen title={t('saved.title')}>
      <FlatList
        data={saved}
        keyExtractor={(place) => place.slug}
        renderItem={({ item }) => <PlaceRow place={item} />}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[styles.list, { paddingBottom: space.l + list }]}
        ListEmptyComponent={
          <Message
            icon="heart-outline"
            title={t('saved.none')}
            body={t('saved.noneHelp')}
            action={<Button label={t('saved.explore')} onPress={() => router.navigate('/explore')} />}
          />
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: space.s, padding: space.l, flexGrow: 1 } });
