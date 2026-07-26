import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import { Icon, type IconName } from '../icon/Icon';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  size?: 'sm' | 'md';
};

export function Chip({ label, selected, onPress, icon, size = 'md' }: ChipProps) {
  const theme = useTheme();
  const { colors } = theme;
  const height = size === 'sm' ? 32 : 38;

  const content = (
    <View
      style={[
        styles.base,
        {
          height,
          borderRadius: height / 2,
          paddingHorizontal: theme.spacing.lg,
          backgroundColor: selected ? colors.primaryContainer : colors.surfaceContainer,
          borderWidth: selected ? 0 : 1,
          borderColor: colors.outlineVariant,
        },
      ]}
    >
      {icon && <Icon name={icon} size={16} color={selected ? colors.onPrimaryContainer : colors.onSurfaceVariant} />}
      <Text
        style={[
          theme.typography.labelLarge,
          { color: selected ? colors.onPrimaryContainer : colors.onSurfaceVariant },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={4}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
