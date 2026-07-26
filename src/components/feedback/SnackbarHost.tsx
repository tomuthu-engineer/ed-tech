import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { useUiStore } from '../../store/uiStore';

/** Renders the top of the global snackbar queue. Mount once at the app root, above navigation. */
export function SnackbarHost({ bottomOffset = 0 }: { bottomOffset?: number }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const queue = useUiStore(s => s.snackbarQueue);
  const dismiss = useUiStore(s => s.dismissSnackbar);
  const current = queue[0];

  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(() => dismiss(current.id), 3200);
    return () => clearTimeout(timer);
  }, [current, dismiss]);

  if (!current) return null;

  const toneColor = {
    primary: theme.colors.primary,
    success: theme.colors.success,
    warning: theme.colors.warning,
    error: theme.colors.error,
  }[current.tone];

  return (
    <Animated.View
      entering={FadeInDown.duration(220)}
      exiting={FadeOutDown.duration(180)}
      style={[
        styles.wrap,
        theme.elevation(3),
        {
          bottom: bottomOffset + insets.bottom + theme.spacing.lg,
          backgroundColor: theme.colors.onBackground,
          borderRadius: theme.radius.lg,
          paddingHorizontal: theme.spacing.lg,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: toneColor }]} />
      <Text style={[theme.typography.bodyMedium, styles.text, { color: theme.colors.background }]} numberOfLines={2}>
        {current.text}
      </Text>
      {current.actionLabel && (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            current.onAction?.();
            dismiss(current.id);
          }}
          hitSlop={8}
        >
          <Text style={[theme.typography.labelLarge, { color: theme.colors.primary }]}>{current.actionLabel}</Text>
        </Pressable>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  text: { flex: 1 },
});
