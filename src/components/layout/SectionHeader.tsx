import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import { Icon } from '../icon/Icon';

type SectionHeaderProps = {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function SectionHeader({ title, subtitle, actionLabel, onAction }: SectionHeaderProps) {
  const theme = useTheme();

  return (
    <View style={[styles.row, { marginBottom: theme.spacing.md }]}>
      <View style={{ flex: 1 }}>
        <Text style={[theme.typography.title2, { color: theme.colors.onSurface }]}>{title}</Text>
        {subtitle && (
          <Text style={[theme.typography.bodySmall, { color: theme.colors.onSurfaceVariant, marginTop: 2 }]}>
            {subtitle}
          </Text>
        )}
      </View>
      {actionLabel && onAction && (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={8} style={styles.action}>
          <Text style={[theme.typography.labelLarge, { color: theme.colors.primary }]}>{actionLabel}</Text>
          <Icon name="chevronRight" size={16} color={theme.colors.primary} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  action: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
