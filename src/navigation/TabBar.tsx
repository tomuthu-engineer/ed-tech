import React, { useEffect } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useTheme } from '../theme';
import { easing, duration } from '../theme/motion';
import { HomeIcon, LearningIcon, CommunityIcon } from '../components/icon/svg';

type TabIconComponent = React.FC<{ size?: number; color?: string; filled?: boolean }>;

const tabIconComponent: Record<string, TabIconComponent> = {
  HomeTab: HomeIcon,
  LearningTab: LearningIcon,
  CommunityTab: CommunityIcon,
};



const PILL_WIDTH = 68;

/** Custom bottom tab bar with an animated pill indicator behind the active tab. */
export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const indicatorX = useSharedValue(0);
  const indicatorWidth = useSharedValue(PILL_WIDTH);
  const tabLayouts = React.useRef<{ x: number; width: number }[]>([]);

  // Hide the tab bar when the active tab's stack is on a sub-screen (not the root).
  const activeRoute = state.routes[state.index];
  const nestedState = activeRoute.state;
  const isOnRootScreen = !nestedState || nestedState.index === 0;

  const measureTab = (index: number) => (e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    tabLayouts.current[index] = { x, width };
    if (index === state.index) {
      indicatorX.value = x + (width - PILL_WIDTH) / 2;
      indicatorWidth.value = PILL_WIDTH;
    }
  };

  useEffect(() => {
    const layout = tabLayouts.current[state.index];
    if (layout) {
      const targetX = layout.x + (layout.width - PILL_WIDTH) / 2;
      indicatorX.value = withTiming(targetX, { duration: duration.standard, easing: easing.standard });
      indicatorWidth.value = withTiming(PILL_WIDTH, { duration: duration.standard, easing: easing.standard });
    }
  }, [state.index, indicatorX, indicatorWidth]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
    width: indicatorWidth.value,
  }));

  if (!isOnRootScreen) return null;

  const pillColor = theme.isDark
    ? 'rgba(255,255,255,0.08)'
    : 'rgba(0,0,0,0.06)';

  return (
    <View style={[styles.wrap, { paddingBottom: insets.bottom, backgroundColor: theme.colors.background }]}>
      <View style={[styles.bar, { backgroundColor: theme.colors.background }]}>
        <Animated.View
          style={[styles.indicator, indicatorStyle, { backgroundColor: pillColor }]}
        />
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;
          const IconComponent = tabIconComponent[route.name] ?? HomeIcon;
          const iconColor = isFocused ? theme.colors.onSurface : theme.colors.onSurfaceVariant;

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onLayout={measureTab(index)}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? route.name}
              style={styles.tab}
              hitSlop={8}
            >
              <IconComponent size={26} color={iconColor} filled={isFocused} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {},
  bar: { flexDirection: 'row', height: 56, paddingHorizontal: 16, position: 'relative' },
  indicator: { position: 'absolute', top: 8, bottom: 8, left: 0, borderRadius: 20 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});


