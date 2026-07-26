import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';

/** Bottom-pinned action bar (e.g. course Enroll button) that floats above content with a soft top edge. */
export function StickyCTA({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.wrap,
        theme.elevation(3),
        {
          backgroundColor: theme.colors.surface,
          paddingHorizontal: theme.screenPadding,
          paddingTop: theme.spacing.lg,
          paddingBottom: Math.max(insets.bottom, theme.spacing.lg),
          borderTopLeftRadius: theme.radius.xl,
          borderTopRightRadius: theme.radius.xl,
        },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
