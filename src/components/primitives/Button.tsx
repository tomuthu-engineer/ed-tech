import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { Icon, type IconName } from '../icon/Icon';
import { usePressScale } from './usePressScale';

export type ButtonVariant = 'filled' | 'tonal' | 'outlined' | 'text';
export type ButtonSize = 'md' | 'lg';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: IconName;
  rightIcon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  label,
  onPress,
  variant = 'filled',
  size = 'md',
  leftIcon,
  rightIcon,
  disabled,
  loading,
  fullWidth,
  style,
  testID,
}: ButtonProps) {
  const theme = useTheme();
  const { style: pressStyle, onPressIn, onPressOut } = usePressScale(0.97);
  const height = size === 'lg' ? 56 : 48;
  const isDisabled = disabled || loading;

  const palette = getPalette(variant, theme);

  return (
    <AnimatedPressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      accessibilityLabel={label}
      disabled={isDisabled}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={[
        pressStyle,
        styles.base,
        {
          height,
          borderRadius: height / 2,
          backgroundColor: palette.background,
          borderWidth: variant === 'outlined' ? 1.5 : 0,
          borderColor: palette.border,
          paddingHorizontal: theme.spacing.xxl,
          opacity: isDisabled ? theme.stateOpacity.disabled + 0.3 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.content} size="small" />
      ) : (
        <View style={styles.content}>
          {leftIcon && <Icon name={leftIcon} size={18} color={palette.content} />}
          <Text style={[theme.typography.button, { color: palette.content }]} numberOfLines={1}>
            {label}
          </Text>
          {rightIcon && <Icon name={rightIcon} size={18} color={palette.content} />}
        </View>
      )}
    </AnimatedPressable>
  );
}

function getPalette(variant: ButtonVariant, theme: ReturnType<typeof useTheme>) {
  const { colors } = theme;
  switch (variant) {
    case 'filled':
      return { background: colors.primary, content: colors.onPrimary, border: 'transparent' };
    case 'tonal':
      return { background: colors.primaryContainer, content: colors.onPrimaryContainer, border: 'transparent' };
    case 'outlined':
      return { background: 'transparent', content: colors.primary, border: colors.outline };
    case 'text':
      return { background: 'transparent', content: colors.primary, border: 'transparent' };
  }
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
