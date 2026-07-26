import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { Icon, type IconName } from '../icon/Icon';
import { usePressScale } from './usePressScale';

type FABProps = {
  icon: IconName;
  label?: string;
  onPress: () => void;
  accessibilityLabel: string;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function FAB({ icon, label, onPress, accessibilityLabel }: FABProps) {
  const theme = useTheme();
  const { style, onPressIn, onPressOut } = usePressScale(0.94);

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={[
        style,
        styles.base,
        theme.elevation(3),
        {
          backgroundColor: theme.colors.primary,
          borderRadius: theme.radius.full,
          paddingHorizontal: label ? theme.spacing.xl : 0,
          width: label ? undefined : 56,
          height: 56,
        },
      ]}
    >
      <Icon name={icon} size={22} color={theme.colors.onPrimary} />
      {label && <Text style={[theme.typography.button, { color: theme.colors.onPrimary }]}>{label}</Text>}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
