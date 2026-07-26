/**
 * RN 0.86's TypeScript types dropped `StyleSheet.absoluteFillObject` — this is the
 * plain-object equivalent, safe to spread into other style objects.
 */
export const absoluteFillStyle = {
  position: 'absolute' as const,
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
};
