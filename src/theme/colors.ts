/**
 * Semantic color tokens.
 *
 * Dark theme is NOT a simple inversion: brand roles swap to lighter tones for
 * on-dark contrast, containers become deep tints (not black), and elevation
 * is communicated by lightening the surface (surfaceTint) rather than by
 * darkening shadows the way light mode does.
 */

export interface ColorScheme {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  background: string;
  onBackground: string;
  surface: string;
  onSurface: string;
  surfaceDim: string;
  surfaceBright: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  onSurfaceVariant: string;
  outline: string;
  outlineVariant: string;
  surfaceTint: string;
  success: string;
  onSuccess: string;
  successContainer: string;
  onSuccessContainer: string;
  warning: string;
  onWarning: string;
  warningContainer: string;
  onWarningContainer: string;
  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;
  info: string;
  onInfo: string;
  infoContainer: string;
  onInfoContainer: string;
  live: string;
  onLive: string;
  scrim: string;
  shadow: string;
  overlay: string;
}

export const lightColors: ColorScheme = {
  // Brand
  primary: '#6D5EF5',
  onPrimary: '#FFFFFF',
  primaryContainer: '#E4E0FF',
  onPrimaryContainer: '#241A6B',

  secondary: '#8B7BFF',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#ECE8FF',
  onSecondaryContainer: '#2E2470',

  tertiary: '#0F9C82',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#D3F6EC',
  onTertiaryContainer: '#073F32',

  // Neutral surfaces
  background: '#FBFAFF',
  onBackground: '#1B1B21',
  surface: '#FFFFFF',
  onSurface: '#1B1B21',
  surfaceDim: '#DED8E5',
  surfaceBright: '#FFFFFF',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#F7F5FC',
  surfaceContainer: '#F1EEF9',
  surfaceContainerHigh: '#EBE6F5',
  surfaceContainerHighest: '#E5E0F0',
  onSurfaceVariant: '#46454F',
  outline: '#79767F',
  outlineVariant: '#CAC5D0',
  surfaceTint: '#6D5EF5',

  // Semantic
  success: '#1E9E63',
  onSuccess: '#FFFFFF',
  successContainer: '#D3F6E3',
  onSuccessContainer: '#04432A',

  warning: '#B7791F',
  onWarning: '#FFFFFF',
  warningContainer: '#FCEBC8',
  onWarningContainer: '#4A3200',

  error: '#DC3B46',
  onError: '#FFFFFF',
  errorContainer: '#FFDAD9',
  onErrorContainer: '#5C0009',

  info: '#2F7CF6',
  onInfo: '#FFFFFF',
  infoContainer: '#DCE7FF',
  onInfoContainer: '#001B4D',

  live: '#FF3B4E',
  onLive: '#FFFFFF',

  scrim: '#000000',
  shadow: '#170F3E',
  overlay: 'rgba(23, 15, 62, 0.55)',
} as const;

export const darkColors: ColorScheme = {
  primary: '#C4BBFF',
  onPrimary: '#2B1E78',
  primaryContainer: '#3F2FA3',
  onPrimaryContainer: '#E4DFFF',

  secondary: '#C9C0FF',
  onSecondary: '#33266E',
  secondaryContainer: '#4A3B96',
  onSecondaryContainer: '#ECE8FF',

  tertiary: '#7EDCC3',
  onTertiary: '#04382C',
  tertiaryContainer: '#0B5443',
  onTertiaryContainer: '#B9F3E3',

  background: '#131218',
  onBackground: '#E7E3ED',
  surface: '#131218',
  onSurface: '#E7E3ED',
  surfaceDim: '#131218',
  surfaceBright: '#38363F',
  surfaceContainerLowest: '#0D0C11',
  surfaceContainerLow: '#1B1A21',
  surfaceContainer: '#201F27',
  surfaceContainerHigh: '#2B2A32',
  surfaceContainerHighest: '#36343D',
  onSurfaceVariant: '#C9C4D1',
  outline: '#928F9A',
  outlineVariant: '#46444E',
  surfaceTint: '#C4BBFF',

  success: '#7FDCA6',
  onSuccess: '#05391F',
  successContainer: '#0B5C36',
  onSuccessContainer: '#C6F3D8',

  warning: '#F3C56E',
  onWarning: '#402D00',
  warningContainer: '#5C4200',
  onWarningContainer: '#FCE3AE',

  error: '#FFB4AB',
  onError: '#690007',
  errorContainer: '#8C1622',
  onErrorContainer: '#FFDAD9',

  info: '#A8C7FF',
  onInfo: '#002E6D',
  infoContainer: '#0C4497',
  onInfoContainer: '#DCE7FF',

  live: '#FF5A6B',
  onLive: '#3D000A',

  scrim: '#000000',
  shadow: '#000000',
  overlay: 'rgba(0, 0, 0, 0.65)',
};

/** Brand gradient — reserved for hero moments only (celebration, streak hero, empty-state art). */
export const brandGradient = {
  light: ['#6D5EF5', '#8B7BFF'] as const,
  dark: ['#4A3BC9', '#6D5EF5'] as const,
};

/** Opacity tokens for disabled/pressed/hover-analogue states on top of any color. */
export const stateOpacity = {
  disabled: 0.38,
  pressed: 0.12,
  hovered: 0.08,
  focused: 0.12,
  dragged: 0.16,
};
