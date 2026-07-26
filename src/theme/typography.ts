import { Platform } from 'react-native';

/**
 * Type scale. Uses the system font (SF Pro on iOS, Roboto on Android) so the
 * app runs without native font-linking. Swap `fontFamily` here for a brand
 * face (e.g. Inter/Manrope) once assets are linked — no call-site changes.
 */
const fontFamily = Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' });
const fontFamilyMedium = Platform.select({ ios: 'System', android: 'sans-serif-medium', default: 'System' });

type TypeStyle = {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  fontWeight: '400' | '500' | '600' | '700';
  letterSpacing: number;
};

export const typography: Record<string, TypeStyle> = {
  displayLarge: { fontFamily: fontFamilyMedium!, fontSize: 40, lineHeight: 48, fontWeight: '700', letterSpacing: -0.5 },
  displayMedium: { fontFamily: fontFamilyMedium!, fontSize: 34, lineHeight: 42, fontWeight: '700', letterSpacing: -0.4 },

  largeTitle: { fontFamily: fontFamilyMedium!, fontSize: 28, lineHeight: 36, fontWeight: '700', letterSpacing: -0.3 },
  title1: { fontFamily: fontFamilyMedium!, fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.2 },
  title2: { fontFamily: fontFamilyMedium!, fontSize: 20, lineHeight: 26, fontWeight: '600', letterSpacing: -0.1 },
  title3: { fontFamily: fontFamilyMedium!, fontSize: 18, lineHeight: 24, fontWeight: '600', letterSpacing: 0 },

  bodyLarge: { fontFamily: fontFamily!, fontSize: 16, lineHeight: 24, fontWeight: '400', letterSpacing: 0.1 },
  bodyMedium: { fontFamily: fontFamily!, fontSize: 14, lineHeight: 20, fontWeight: '400', letterSpacing: 0.1 },
  bodySmall: { fontFamily: fontFamily!, fontSize: 12, lineHeight: 18, fontWeight: '400', letterSpacing: 0.2 },

  labelLarge: { fontFamily: fontFamilyMedium!, fontSize: 14, lineHeight: 20, fontWeight: '600', letterSpacing: 0.1 },
  labelMedium: { fontFamily: fontFamilyMedium!, fontSize: 12, lineHeight: 16, fontWeight: '600', letterSpacing: 0.2 },
  labelSmall: { fontFamily: fontFamilyMedium!, fontSize: 11, lineHeight: 14, fontWeight: '600', letterSpacing: 0.3 },

  button: { fontFamily: fontFamilyMedium!, fontSize: 15, lineHeight: 20, fontWeight: '600', letterSpacing: 0.1 },
  caption: { fontFamily: fontFamily!, fontSize: 12, lineHeight: 16, fontWeight: '400', letterSpacing: 0.2 },
  overline: { fontFamily: fontFamilyMedium!, fontSize: 11, lineHeight: 14, fontWeight: '700', letterSpacing: 0.8 },
};

export type TypographyToken = keyof typeof typography;
