import React, { useRef, useState } from 'react';
import { LayoutChangeEvent, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { easing, duration } from '../../theme/motion';

type TabsProps = {
  tabs: string[];
  activeIndex: number;
  onChange: (index: number) => void;
  scrollable?: boolean;
};

export function Tabs({ tabs, activeIndex, onChange, scrollable = false }: TabsProps) {
  const theme = useTheme();
  const layouts = useRef<{ x: number; width: number }[]>([]);
  const indicatorX = useSharedValue(0);
  const indicatorWidth = useSharedValue(0);
  const [ready, setReady] = useState(false);

  const measure = (index: number) => (e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    layouts.current[index] = { x, width };
    if (index === activeIndex) {
      indicatorX.value = x;
      indicatorWidth.value = width;
      setReady(true);
    }
  };

  const handlePress = (index: number) => {
    onChange(index);
    const layout = layouts.current[index];
    if (layout) {
      indicatorX.value = withTiming(layout.x, { duration: duration.standard, easing: easing.standard });
      indicatorWidth.value = withTiming(layout.width, { duration: duration.standard, easing: easing.standard });
    }
  };

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
    width: indicatorWidth.value,
  }));

  const content = (
    <View style={styles.row}>
      {tabs.map((tab, index) => {
        const active = index === activeIndex;
        return (
          <Pressable
            key={tab}
            onLayout={measure(index)}
            onPress={() => handlePress(index)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            hitSlop={6}
            style={[styles.tab, { paddingHorizontal: theme.spacing.md }]}
          >
            <Text
              style={[
                theme.typography.labelLarge,
                { color: active ? theme.colors.onSurface : theme.colors.onSurfaceVariant },
              ]}
            >
              {tab}
            </Text>
          </Pressable>
        );
      })}
      {ready && (
        <Animated.View
          style={[styles.indicator, indicatorStyle, { backgroundColor: theme.colors.primary, borderRadius: theme.radius.full }]}
        />
      )}
    </View>
  );

  if (!scrollable) {
    return <View style={[styles.border, { borderColor: theme.colors.outlineVariant }]}>{content}</View>;
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.border, { borderColor: theme.colors.outlineVariant }]}>
      {content}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  border: { borderBottomWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', position: 'relative' },
  tab: { paddingVertical: 14 },
  indicator: { position: 'absolute', bottom: 0, height: 3 },
});
