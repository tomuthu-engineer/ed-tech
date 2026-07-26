import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import { Icon, type IconName } from '../icon/Icon';
import { Button } from '../primitives/Button';

type StatePlaceholderProps = {
  icon: IconName;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'neutral' | 'error';
};

/** Shared shell for empty/error/offline states — keeps art, spacing, and CTA placement consistent. */
export function StatePlaceholder({ icon, title, description, actionLabel, onAction, tone = 'neutral' }: StatePlaceholderProps) {
  const theme = useTheme();
  const { colors } = theme;
  const iconBg = tone === 'error' ? colors.errorContainer : colors.surfaceContainerHigh;
  const iconColor = tone === 'error' ? colors.onErrorContainer : colors.onSurfaceVariant;

  return (
    <View style={styles.wrap} accessibilityRole="text">
      <View style={[styles.iconWrap, { backgroundColor: iconBg, borderRadius: theme.radius.xxl }]}>
        <Icon name={icon} size={32} color={iconColor} />
      </View>
      <Text style={[theme.typography.title3, { color: colors.onSurface, marginTop: theme.spacing.xl, textAlign: 'center' }]}>
        {title}
      </Text>
      {description && (
        <Text
          style={[
            theme.typography.bodyMedium,
            { color: colors.onSurfaceVariant, marginTop: theme.spacing.sm, textAlign: 'center' },
          ]}
        >
          {description}
        </Text>
      )}
      {actionLabel && onAction && (
        <Button label={actionLabel} onPress={onAction} variant="tonal" style={{ marginTop: theme.spacing.xl, alignSelf: 'center' }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 48, paddingHorizontal: 24 },
  iconWrap: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center' },
});
