import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { Icon } from '../icon/Icon';
import { useNetworkStore } from '../../store/networkStore';

/** Slim app-wide banner shown whenever the simulated network goes offline. Mounted once at the app root. */
export function OfflineBanner() {
  const theme = useTheme();
  const isOffline = useNetworkStore(s => s.isOffline);
  const insets = useSafeAreaInsets();

  if (!isOffline) return null;

  return (
    <Animated.View
      entering={FadeInUp.duration(220)}
      exiting={FadeOutUp.duration(180)}
      style={[
        styles.wrap,
        {
          top: insets.top,
          backgroundColor: theme.colors.onSurface,
          paddingVertical: theme.spacing.sm,
        },
      ]}
      pointerEvents="none"
    >
      <Icon name="wifiOff" size={14} color={theme.colors.surface} />
      <Text style={[theme.typography.labelMedium, { color: theme.colors.surface }]}>You’re offline</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});
