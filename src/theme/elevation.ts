import { Platform } from 'react-native';
import type { ColorScheme } from './colors';

/**
 * Soft elevation presets. Light mode leans on a low-opacity, large-blur,
 * brand-tinted shadow (never harsh/black). Dark mode communicates elevation
 * mainly through a lighter surface tone (`surfaceContainer*`), with shadow
 * kept minimal — stacking shadows on a dark background reads muddy, not premium.
 */
export type ElevationLevel = 0 | 1 | 2 | 3 | 4;

export function getElevation(level: ElevationLevel, colors: ColorScheme, isDark: boolean) {
  if (level === 0) return {};

  const androidElevation = [0, 1, 3, 6, 10][level];
  const iosOpacity = isDark ? [0, 0.28, 0.32, 0.36, 0.4][level] : [0, 0.08, 0.1, 0.12, 0.16][level];
  const iosRadius = [0, 6, 10, 16, 22][level];
  const iosOffsetY = [0, 2, 4, 8, 12][level];

  return Platform.select({
    android: { elevation: androidElevation },
    ios: {
      shadowColor: colors.shadow,
      shadowOpacity: iosOpacity,
      shadowRadius: iosRadius,
      shadowOffset: { width: 0, height: iosOffsetY },
    },
    default: {
      shadowColor: colors.shadow,
      shadowOpacity: iosOpacity,
      shadowRadius: iosRadius,
      shadowOffset: { width: 0, height: iosOffsetY },
    },
  });
}

/** Dark-mode surface tone to use per elevation level, per M3 "surface tint" convention. */
export function getSurfaceAtElevation(level: ElevationLevel, colors: ColorScheme) {
  const scale = [
    colors.surface,
    colors.surfaceContainerLow,
    colors.surfaceContainer,
    colors.surfaceContainerHigh,
    colors.surfaceContainerHighest,
  ];
  return scale[level];
}
