import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useTheme } from '../../theme';
import { Icon } from '../icon/Icon';

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  onPressFilter?: () => void;
  editable?: boolean;
  onPress?: () => void;
};

export function SearchBar({ value, onChangeText, placeholder = 'Search courses, topics, people', onSubmit, onPressFilter, editable = true, onPress }: SearchBarProps) {
  const theme = useTheme();
  const { colors } = theme;

  const field = (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: colors.surfaceContainerLow,
          borderRadius: theme.radius.full,
          paddingHorizontal: theme.spacing.lg,
          borderWidth: 1,
          borderColor: colors.outlineVariant,
        },
      ]}
    >
      <Icon name="search" size={20} color={colors.onSurfaceVariant} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.onSurfaceVariant}
        editable={editable}
        onSubmitEditing={onSubmit}
        returnKeyType="search"
        style={[theme.typography.bodyLarge, styles.input, { color: colors.onSurface }]}
      />
      {!!value && (
        <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => onChangeText('')} hitSlop={8}>
          <Icon name="close" size={18} color={colors.onSurfaceVariant} />
        </Pressable>
      )}
      {onPressFilter && (
        <Pressable accessibilityRole="button" accessibilityLabel="Filters" onPress={onPressFilter} hitSlop={8}>
          <Icon name="sliders" size={18} color={colors.primary} />
        </Pressable>
      )}
    </View>
  );

  if (!onPress) return field;

  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Open search">
      <View pointerEvents="none">{field}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 52 },
  input: { flex: 1, paddingVertical: 0 },
});
