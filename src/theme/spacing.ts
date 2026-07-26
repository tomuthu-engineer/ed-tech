/** 4px base spacing scale. Never hardcode raw margin/padding numbers in screens/components — reference these. */
export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
  massive: 48,
  giant: 64,
} as const;

/** Standard horizontal screen gutter used across all screens for a consistent rhythm. */
export const screenPadding = spacing.xl;

export const radius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 28,
  full: 999,
} as const;

export const touchTarget = {
  min: 44,
  comfortable: 48,
};
