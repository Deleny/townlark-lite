import { Image } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { art } from '@/demo/art';
import { inkOn, mix } from '@/lib/color';
import type { Photo, Place } from '@/lib/types';

import { Icon, safeIcon } from './ui';

/** A place's photo. Without one, a cover in the category's color, so lists never look broken. */
export function Cover({ place, photo = place.photo, full = false, style }: { place: Place; photo?: Photo | null; full?: boolean; style?: StyleProp<ViewStyle> }) {
  const { color, icon } = place.category;
  const source = photo ? { uri: full ? photo.url : photo.thumb } : place.art ? art[place.art] : undefined;
  return (
    <View style={[styles.box, { backgroundColor: color }, style]}>
      <View style={[styles.circle, { backgroundColor: mix(color, inkOn(color), 0.12) }]} />
      <Icon name={safeIcon(icon)} size={full ? 72 : 38} color={inkOn(color)} />
      {source ? (
        <Image source={source} alt={photo?.alt ?? place.name} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  circle: { position: 'absolute', width: '90%', aspectRatio: 1, borderRadius: 999, right: '-30%', bottom: '-40%' },
});
