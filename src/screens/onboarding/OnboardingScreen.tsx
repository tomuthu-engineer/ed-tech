import React, { useRef, useState } from 'react';
import { Dimensions, FlatList, Pressable, StyleSheet, Text, View, type ViewToken } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../theme';
import { Screen } from '../../components/layout/Screen';
import { Button } from '../../components/primitives/Button';
import { Icon, type IconName } from '../../components/icon/Icon';
import type { AuthStackParamList } from '../../navigation/types';

type Slide = { icon: IconName; title: string; description: string };

const slides: Slide[] = [
  {
    icon: 'graduationCap',
    title: 'Learn without limits',
    description: 'Courses, live classes, and a community built for how you actually learn.',
  },
  {
    icon: 'live',
    title: 'Learn together, live',
    description: 'Join live classes, ask questions, and grow alongside people on the same path.',
  },
  {
    icon: 'trophy',
    title: 'Track every win',
    description: 'Streaks, certificates, and progress that keeps you coming back.',
  },
];

const { width } = Dimensions.get('window');

type Props = NativeStackScreenProps<AuthStackParamList, 'Onboarding'>;

export function OnboardingScreen({ navigation }: Props) {
  const theme = useTheme();
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList<Slide>>(null);

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems[0]?.index != null) setIndex(viewableItems[0].index);
  }).current;

  const finish = () => navigation.replace('Welcome');
  const isLast = index === slides.length - 1;

  return (
    <Screen edges={['top', 'bottom']} padded={false}>
      <View style={styles.skipRow}>
        <Pressable onPress={finish} hitSlop={8}>
          <Text style={[theme.typography.labelLarge, { color: theme.colors.onSurfaceVariant }]}>Skip</Text>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={slides}
        keyExtractor={item => item.title}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        renderItem={({ item }) => <OnboardingSlide slide={item} />}
      />

      <View style={[styles.footer, { paddingHorizontal: theme.screenPadding }]}>
        <View style={styles.dots}>
          {slides.map((_, i) => (
            <Dot key={i} active={i === index} />
          ))}
        </View>
        <Button
          label={isLast ? 'Get started' : 'Next'}
          onPress={() => (isLast ? finish() : listRef.current?.scrollToIndex({ index: index + 1 }))}
          size="lg"
          fullWidth
          rightIcon="chevronRight"
        />
      </View>
    </Screen>
  );
}

function OnboardingSlide({ slide }: { slide: Slide }) {
  const theme = useTheme();
  return (
    <View style={[styles.slide, { width }]}>
      <View
        style={[
          styles.artWrap,
          { backgroundColor: theme.colors.primaryContainer, borderRadius: theme.radius.xxl },
        ]}
      >
        <View style={[styles.artInner, { backgroundColor: theme.colors.surface }]}>
          <Icon name={slide.icon} size={56} color={theme.colors.primary} strokeWidth={1.5} />
        </View>
      </View>
      <Text style={[theme.typography.largeTitle, styles.title, { color: theme.colors.onSurface }]}>{slide.title}</Text>
      <Text style={[theme.typography.bodyLarge, styles.description, { color: theme.colors.onSurfaceVariant }]}>
        {slide.description}
      </Text>
    </View>
  );
}

function Dot({ active }: { active: boolean }) {
  const theme = useTheme();
  const width = useSharedValue(active ? 24 : 8);
  width.value = withTiming(active ? 24 : 8, { duration: 220 });
  const style = useAnimatedStyle(() => ({ width: width.value }));

  return (
    <Animated.View
      style={[
        style,
        styles.dot,
        { backgroundColor: active ? theme.colors.primary : theme.colors.outlineVariant },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  skipRow: { alignItems: 'flex-end', paddingHorizontal: 20, paddingBottom: 8 },
  slide: { alignItems: 'center', paddingHorizontal: 32, paddingTop: 24 },
  artWrap: { width: 220, height: 220, alignItems: 'center', justifyContent: 'center' },
  artInner: { width: 140, height: 140, borderRadius: 70, alignItems: 'center', justifyContent: 'center' },
  title: { textAlign: 'center', marginTop: 40 },
  description: { textAlign: 'center', marginTop: 12 },
  footer: { paddingTop: 16, gap: 20 },
  dots: { flexDirection: 'row', gap: 6, alignSelf: 'center' },
  dot: { height: 8, borderRadius: 4 },
});
