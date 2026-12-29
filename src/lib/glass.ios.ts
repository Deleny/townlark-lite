import { isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';

/** True on iOS 26 and later, where the system draws the glass. Some early iOS 26 builds lack the API, so both are asked. */
export const hasGlass: boolean = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();
