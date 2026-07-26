import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme, absoluteFillStyle } from '../../theme';
import { Button, type ButtonVariant } from '../primitives/Button';

type DialogAction = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
};

type DialogProps = {
  visible: boolean;
  title: string;
  description?: string;
  primaryAction: DialogAction;
  secondaryAction?: DialogAction;
  onRequestClose?: () => void;
};

export function Dialog({ visible, title, description, primaryAction, secondaryAction, onRequestClose }: DialogProps) {
  const theme = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onRequestClose} statusBarTranslucent>
      <Pressable style={[styles.backdrop, { backgroundColor: theme.colors.overlay }]} onPress={onRequestClose} />
      <View style={styles.centerWrap} pointerEvents="box-none">
        <View
          style={[
            styles.card,
            theme.elevation(4),
            { backgroundColor: theme.colors.surfaceContainerHigh, borderRadius: theme.radius.xl, padding: theme.spacing.xl },
          ]}
        >
          <Text style={[theme.typography.title3, { color: theme.colors.onSurface }]}>{title}</Text>
          {description && (
            <Text style={[theme.typography.bodyMedium, { color: theme.colors.onSurfaceVariant, marginTop: theme.spacing.sm }]}>
              {description}
            </Text>
          )}
          <View style={[styles.actions, { marginTop: theme.spacing.xl }]}>
            {secondaryAction && (
              <Button label={secondaryAction.label} onPress={secondaryAction.onPress} variant={secondaryAction.variant ?? 'text'} />
            )}
            <Button label={primaryAction.label} onPress={primaryAction.onPress} variant={primaryAction.variant ?? 'filled'} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...absoluteFillStyle },
  centerWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  card: { width: '100%', maxWidth: 400 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
});
