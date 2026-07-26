import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme';

export type BadgeTone = 'primary' | 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'live';

type BadgeProps = {
  label: string;
  tone?: BadgeTone;
  dot?: boolean;
};

export function Badge({ label, tone = 'primary', dot }: BadgeProps) {
  const theme = useTheme();
  const { background, content } = getTone(tone, theme);

  return (
    <View style={[styles.base, { backgroundColor: background, paddingHorizontal: dot ? 8 : 10 }]}>
      {dot && <View style={[styles.dot, { backgroundColor: content }]} />}
      <Text style={[theme.typography.labelSmall, { color: content }]}>{label}</Text>
    </View>
  );
}

function getTone(tone: BadgeTone, theme: ReturnType<typeof useTheme>) {
  const { colors } = theme;
  switch (tone) {
    case 'primary':
      return { background: colors.primaryContainer, content: colors.onPrimaryContainer };
    case 'success':
      return { background: colors.successContainer, content: colors.onSuccessContainer };
    case 'warning':
      return { background: colors.warningContainer, content: colors.onWarningContainer };
    case 'error':
      return { background: colors.errorContainer, content: colors.onErrorContainer };
    case 'info':
      return { background: colors.infoContainer, content: colors.onInfoContainer };
    case 'live':
      return { background: colors.live, content: colors.onLive };
    case 'neutral':
      return { background: colors.surfaceContainerHigh, content: colors.onSurfaceVariant };
  }
}

const styles = StyleSheet.create({
  base: {
    height: 22,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
