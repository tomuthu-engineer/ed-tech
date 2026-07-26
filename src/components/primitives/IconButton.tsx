import React from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { Icon, type IconName } from '../icon/Icon';
import { usePressScale } from './usePressScale';

type IconButtonProps = {
  name: IconName;
  onPress: () => void;
  accessibilityLabel: string;
  size?: number;
  variant?: 'plain' | 'tonal' | 'filled';
  color?: string;
  /** Fills the icon glyph itself (e.g. a liked heart, a saved bookmark) — independent of `variant`. */
  iconFilled?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function IconButton({
  name,
  onPress,
  accessibilityLabel,
  size = 22,
  variant = 'plain',
  color,
  iconFilled,
  disabled,
  style,
}: IconButtonProps) {
  const theme = useTheme();
  const { style: pressStyle, onPressIn, onPressOut } = usePressScale(0.9);

  const background =
    variant === 'filled' ? theme.colors.primary : variant === 'tonal' ? theme.colors.surfaceContainerHigh : 'transparent';
  const iconColor = color ?? (variant === 'filled' ? theme.colors.onPrimary : theme.colors.onSurface);

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      hitSlop={8}
      style={[
        pressStyle,
        styles.base,
        {
          width: theme.touchTarget.comfortable,
          height: theme.touchTarget.comfortable,
          borderRadius: theme.touchTarget.comfortable / 2,
          backgroundColor: background,
          opacity: disabled ? theme.stateOpacity.disabled + 0.3 : 1,
        },
        style,
      ]}
    >
      <Icon name={name} size={size} color={iconColor} fill={iconFilled ? iconColor : undefined} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
});
