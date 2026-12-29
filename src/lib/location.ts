import * as Location from 'expo-location';

import type { Coords } from './types';

/** Asks for the position once, only when the person chooses "Near me". */
export async function whereAmI(): Promise<Coords | 'denied' | 'failed'> {
  try {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (!granted) return 'denied';
    const position =
      (await Location.getLastKnownPositionAsync({ maxAge: 5 * 60_000 }).catch(() => null)) ??
      (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
    return { lat: position.coords.latitude, lng: position.coords.longitude };
  } catch {
    return 'failed';
  }
}
