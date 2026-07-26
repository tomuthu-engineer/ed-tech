import React from 'react';
import { RefreshControl, ScrollView, StatusBar, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';

type ScreenProps = {
  children: React.ReactNode;
  scroll?: boolean;
  edges?: Array<'top' | 'bottom'>;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  onRefresh?: () => void;
  refreshing?: boolean;
  statusBarStyle?: 'light-content' | 'dark-content';
};

/**
 * Base screen wrapper: safe-area aware, edge-to-edge by default (only pads the edges you ask
 * for), and themed status bar. Every screen should sit inside this rather than re-deriving
 * insets/background per screen.
 */
export function Screen({
  children,
  scroll = false,
  edges = ['top', 'bottom'],
  padded = true,
  style,
  contentStyle,
  onRefresh,
  refreshing,
  statusBarStyle,
}: ScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const paddingTop = edges.includes('top') ? insets.top : 0;
  const paddingBottom = edges.includes('bottom') ? insets.bottom : 0;

  const content = (
    <View
      style={[
        padded && { paddingHorizontal: theme.screenPadding },
        contentStyle,
      ]}
    >
      {children}
    </View>
  );

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background, paddingTop, paddingBottom }, style]}>
      <StatusBar
        barStyle={statusBarStyle ?? (theme.isDark ? 'light-content' : 'dark-content')}
        backgroundColor="transparent"
        translucent
      />
      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={!!refreshing}
                onRefresh={onRefresh}
                tintColor={theme.colors.primary}
                colors={[theme.colors.primary]}
              />
            ) : undefined
          }
        >
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 40 },
});
