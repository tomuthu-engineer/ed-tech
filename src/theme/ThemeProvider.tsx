import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { darkColors, lightColors, brandGradient, stateOpacity, type ColorScheme } from './colors';
import { typography } from './typography';
import { spacing, radius, screenPadding, touchTarget } from './spacing';
import { getElevation, getSurfaceAtElevation, type ElevationLevel } from './elevation';
import { duration, easing, springs } from './motion';
import { useThemeStore } from '../store/themeStore';

export type Theme = {
  isDark: boolean;
  colors: ColorScheme;
  typography: typeof typography;
  spacing: typeof spacing;
  radius: typeof radius;
  screenPadding: number;
  touchTarget: typeof touchTarget;
  motion: { duration: typeof duration; easing: typeof easing; springs: typeof springs };
  gradient: readonly string[];
  stateOpacity: typeof stateOpacity;
  elevation: (level: ElevationLevel) => ReturnType<typeof getElevation>;
  surfaceAtElevation: (level: ElevationLevel) => string;
};

const ThemeContext = createContext<Theme | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const mode = useThemeStore(s => s.mode);
  const isDark = mode === 'system' ? systemScheme === 'dark' : mode === 'dark';

  const theme = useMemo<Theme>(() => {
    const colors = isDark ? darkColors : lightColors;
    return {
      isDark,
      colors,
      typography,
      spacing,
      radius,
      screenPadding,
      touchTarget,
      motion: { duration, easing, springs },
      gradient: isDark ? brandGradient.dark : brandGradient.light,
      stateOpacity,
      elevation: level => getElevation(level, colors, isDark),
      surfaceAtElevation: level => getSurfaceAtElevation(level, colors),
    };
  }, [isDark]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
