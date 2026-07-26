import { Easing } from 'react-native-reanimated';

/** Durations in ms. Keep interactions snappy — nothing above `slow` outside of celebratory moments. */
export const duration = {
  instant: 100,
  fast: 150,
  standard: 220,
  slow: 320,
  emphasized: 480,
  celebration: 900,
};

export const easing = {
  standard: Easing.bezier(0.2, 0, 0, 1),
  decelerate: Easing.bezier(0, 0, 0, 1),
  accelerate: Easing.bezier(0.3, 0, 1, 1),
  emphasized: Easing.bezier(0.3, 0, 0.1, 1),
};

export const springs = {
  snappy: { damping: 20, stiffness: 260, mass: 0.7 },
  gentle: { damping: 18, stiffness: 160, mass: 0.9 },
  bouncy: { damping: 12, stiffness: 180, mass: 0.8 },
};
