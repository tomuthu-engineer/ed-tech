import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useQueryClient } from '@tanstack/react-query';
import { useTheme } from '../../theme';
import { Screen } from '../../components/layout/Screen';
import { SectionHeader } from '../../components/layout/SectionHeader';
import { SearchBar } from '../../components/primitives/SearchBar';
import { Avatar } from '../../components/primitives/Avatar';
import { IconButton } from '../../components/primitives/IconButton';
import { Icon, type IconName } from '../../components/icon/Icon';
import { CourseCard } from '../../components/cards/CourseCard';
import { Skeleton } from '../../components/primitives/Skeleton';
import { ErrorState } from '../../components/feedback/ErrorState';
import { EmptyState } from '../../components/feedback/EmptyState';
import { useAuthStore } from '../../store/authStore';
import {
  useFeaturedCourses,
  useCourses,
} from '../../hooks/useCourses';
import { useUpcomingLiveSessions } from '../../hooks/useLive';
import { UpcomingClassCard } from '../../components/cards/UpcomingClassCard';
import type { Course } from '../../types/models';
import type { HomeStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<HomeStackParamList, 'HomeMain'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const ALL_CATEGORY = 'All';

// Static mapping for premium category cards
const CATEGORY_MAP: Record<string, { icon: IconName; color: string; bg: string }> = {
  'Web Development': { icon: 'globe', color: '#2563EB', bg: '#DBEAFE' },
  'Data Science': { icon: 'trending', color: '#059669', bg: '#D1FAE5' },
  'UI/UX Design': { icon: 'layers', color: '#D97706', bg: '#FEF3C7' },
  'Mobile Development': { icon: 'system', color: '#7C3AED', bg: '#EDE9FE' },
  'Cloud & DevOps': { icon: 'cloudOff', color: '#475569', bg: '#F1F5F9' },
  'Product Management': { icon: 'award', color: '#DB2777', bg: '#FCE7F3' },
  'Artificial Intelligence': { icon: 'sparkles', color: '#9333EA', bg: '#F3E8FF' },
  'Career Skills': { icon: 'badgeCheck', color: '#0284C7', bg: '#E0F2FE' },
};

const DEFAULT_CATEGORY_STYLE = { icon: 'star' as IconName, color: '#4B5563', bg: '#F3F4F6' };

export function HomeScreen({ navigation }: Props) {
  const theme = useTheme();
  const { colors } = theme;
  const user = useAuthStore(s => s.user);
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const featuredQuery = useFeaturedCourses();
  const allCoursesQuery = useCourses();
  const upcomingLiveQuery = useUpcomingLiveSessions();

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries();
    setRefreshing(false);
  };

  const openCourse = (courseId: string) => navigation.navigate('CourseDetails', { courseId });

  // Derive unique categories from all courses
  const categories = useMemo(() => {
    const cats = new Set((allCoursesQuery.data ?? []).map(c => c.category));
    return [ALL_CATEGORY, ...Array.from(cats)];
  }, [allCoursesQuery.data]);

  const courses = allCoursesQuery.data ?? [];

  return (
    <Screen
      scroll
      padded={false}
      onRefresh={onRefresh}
      refreshing={refreshing}
      contentStyle={{ paddingBottom: 40 }}
    >
      {/* ── Header ─────────────────────────────────────────────── */}
      <View style={[styles.header, { paddingHorizontal: theme.screenPadding }]}>
        <Pressable onPress={() => navigation.navigate('ProfileMain')} style={styles.headerLeft}>
          <Avatar uri={user?.avatarUrl} name={user?.name ?? 'You'} size={44} />
          <View>
            <Text
              style={[
                theme.typography.caption,
                { color: theme.colors.primary, fontWeight: '600', letterSpacing: 0.5 },
              ]}
            >
              {greeting().toUpperCase()}
            </Text>
            <Text
              style={[
                theme.typography.title2,
                { color: theme.colors.onSurface, fontWeight: '700', marginTop: 1 },
              ]}
            >
              {user?.name ?? 'Learner'}
            </Text>
          </View>
        </Pressable>
        <IconButton
          name="notifications"
          accessibilityLabel="Notifications"
          variant="tonal"
          onPress={() => navigation.navigate('Notifications')}
        />
      </View>

      {/* ── Search Bar ─────────────────────────────────────────── */}
      <View style={{ paddingHorizontal: theme.screenPadding, marginTop: theme.spacing.lg }}>
        <SearchBar
          value=""
          onChangeText={() => {}}
          onPress={() => navigation.navigate('Search')}
          editable={false}
          placeholder="Search courses, skills, or topics..."
        />
      </View>

      {/* ── Carousel Banners ───────────────────────────────────── */}
      <View style={{ marginTop: theme.spacing.xl }}>
        {featuredQuery.isLoading ? (
          <View style={{ paddingHorizontal: theme.screenPadding }}>
            <Skeleton height={170} radius={20} />
          </View>
        ) : (featuredQuery.data ?? []).length > 0 ? (
          <BannerCarousel
            courses={featuredQuery.data!}
            onPress={openCourse}
          />
        ) : null}
      </View>

      {/* ── Browse by Category ─────────────────────────────────── */}
      <View style={{ marginTop: theme.spacing.xxl }}>
        <View style={{ paddingHorizontal: theme.screenPadding, marginBottom: theme.spacing.md }}>
          <Text style={[theme.typography.title3, { color: colors.onSurface, fontWeight: '700' }]}>
            Browse by Category
          </Text>
        </View>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: theme.screenPadding, gap: 16, paddingBottom: 16 }}
        >
          {categories.filter(c => c !== 'All').map(cat => {
            const style = CATEGORY_MAP[cat] || DEFAULT_CATEGORY_STYLE;
            
            const iconBg = theme.isDark ? colors.surfaceContainerHigh : style.bg;
            const iconColor = style.color;
            const textColor = colors.onSurfaceVariant;

            return (
              <Pressable
                key={cat}
                onPress={() => navigation.navigate('Category', { category: cat })}
                style={{ alignItems: 'center', width: 72 }}
              >
                <View 
                  style={[
                    styles.compactCategoryIconWrap, 
                    { 
                      backgroundColor: iconBg,
                      borderColor: theme.isDark ? colors.outlineVariant : 'transparent',
                      borderWidth: theme.isDark ? StyleSheet.hairlineWidth : 0,
                    }
                  ]}
                >
                  <Icon name={style.icon} size={28} color={iconColor} />
                </View>
                <Text 
                  style={[
                    theme.typography.caption, 
                    { color: textColor, marginTop: 8, textAlign: 'center', fontWeight: '500' }
                  ]} 
                  numberOfLines={2}
                >
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* ── Upcoming Live Sessions ─────────────────────────────── */}
      <View style={{ marginTop: theme.spacing.lg }}>
        <View style={{ paddingHorizontal: theme.screenPadding }}>
          <SectionHeader 
            title="Upcoming Courses" 
            actionLabel="See All"
            onActionPress={() => navigation.navigate('LiveClasses')}
          />
        </View>
        
        {upcomingLiveQuery.isLoading ? (
          <View style={{ paddingHorizontal: theme.screenPadding, marginTop: theme.spacing.md }}>
            <Skeleton height={140} radius={16} />
          </View>
        ) : upcomingLiveQuery.isError ? (
          <View style={{ paddingHorizontal: theme.screenPadding }}>
            <ErrorState error={upcomingLiveQuery.error} onRetry={upcomingLiveQuery.refetch} />
          </View>
        ) : upcomingLiveQuery.data && upcomingLiveQuery.data.length > 0 ? (
          <FlatList
            data={upcomingLiveQuery.data.slice(0, 5)} // show up to 5 upcoming
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={item => item.id}
            contentContainerStyle={{ paddingHorizontal: theme.screenPadding, gap: 16, paddingBottom: 16, paddingTop: 8 }}
            renderItem={({ item }) => (
              <View style={{ width: 280 }}>
                <UpcomingClassCard
                  session={item}
                  onPress={() => {}} // Navigation to live session detail if it existed
                />
              </View>
            )}
          />
        ) : (
          <View style={{ paddingHorizontal: theme.screenPadding }}>
            <EmptyState
              icon="calendar"
              title="No upcoming courses"
              description="Check back later for new scheduled sessions."
            />
          </View>
        )}
      </View>

      {/* ── Course Grid ────────────────────────────────────────── */}
      <View style={{ paddingHorizontal: theme.screenPadding, marginTop: theme.spacing.lg }}>
        <SectionHeader title="All Courses" />
        {allCoursesQuery.isLoading ? (
          <View style={styles.courseGrid}>
            {[0, 1, 2, 3].map(i => (
              <View key={i} style={styles.courseGridItem}>
                <Skeleton height={130} radius={16} />
                <Skeleton height={14} radius={4} style={{ marginTop: 8 }} />
                <Skeleton height={12} radius={4} style={{ marginTop: 4 }} width={100} />
              </View>
            ))}
          </View>
        ) : allCoursesQuery.isError ? (
          <ErrorState error={allCoursesQuery.error} onRetry={allCoursesQuery.refetch} />
        ) : courses.length === 0 ? (
          <EmptyState
            icon="learning"
            title="No courses found"
            description="Our catalog is currently empty."
          />
        ) : (
          <View style={styles.courseGrid}>
            {courses.map((course: Course) => (
              <View key={course.id} style={styles.courseGridItem}>
                <CourseCard
                  course={course}
                  onPress={() => openCourse(course.id)}
                  width="100%"
                />
              </View>
            ))}
          </View>
        )}
      </View>
    </Screen>
  );
}

// ─── Banner Carousel ──────────────────────────────────────────────────────
function BannerCarousel({
  courses,
  onPress,
}: {
  courses: Course[];
  onPress: (id: string) => void;
}) {
  const theme = useTheme();
  const { colors } = theme;
  const flatListRef = useRef<FlatList>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const BANNER_WIDTH = SCREEN_WIDTH - theme.screenPadding * 2;
  const BANNER_GAP = theme.spacing.md;

  useEffect(() => {
    if (courses.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex(prev => {
        const next = (prev + 1) % courses.length;
        flatListRef.current?.scrollToOffset({
          offset: next * (BANNER_WIDTH + BANNER_GAP),
          animated: true,
        });
        return next;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, [courses.length, BANNER_WIDTH, BANNER_GAP]);

  const onScroll = useCallback(
    (e: any) => {
      const offset = e.nativeEvent.contentOffset.x;
      const index = Math.round(offset / (BANNER_WIDTH + BANNER_GAP));
      setActiveIndex(index);
    },
    [BANNER_WIDTH, BANNER_GAP],
  );

  return (
    <View>
      <FlatList
        ref={flatListRef}
        data={courses}
        horizontal
        pagingEnabled={false}
        snapToInterval={BANNER_WIDTH + BANNER_GAP}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: theme.screenPadding,
          gap: BANNER_GAP,
        }}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => onPress(item.id)}
            accessibilityRole="button"
            accessibilityLabel={`Featured: ${item.title}`}
          >
            <View
              style={[
                styles.banner,
                {
                  width: BANNER_WIDTH,
                  borderRadius: theme.radius.xl,
                  overflow: 'hidden',
                },
              ]}
            >
              <Image
                source={{ uri: item.coverImageUrl }}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.bannerScrim} />
              <View style={styles.bannerContent}>
                <View
                  style={[
                    styles.bannerBadge,
                    {
                      backgroundColor: colors.primary,
                      borderRadius: theme.radius.sm,
                    },
                  ]}
                >
                  <Icon name="sparkles" size={12} color={colors.onPrimary} />
                  <Text
                    style={[
                      theme.typography.labelSmall,
                      { color: colors.onPrimary },
                    ]}
                  >
                    Featured
                  </Text>
                </View>
                <Text
                  style={[
                    theme.typography.title2,
                    { color: '#FFFFFF', fontWeight: '700', marginTop: 8 },
                  ]}
                  numberOfLines={2}
                >
                  {item.title}
                </Text>
                <Text
                  style={[
                    theme.typography.bodySmall,
                    { color: 'rgba(255,255,255,0.85)', marginTop: 4 },
                  ]}
                  numberOfLines={1}
                >
                  {item.instructor.name} · {item.durationHours}h · {item.level}
                </Text>
              </View>
            </View>
          </Pressable>
        )}
      />

      {courses.length > 1 && (
        <View style={styles.dotsRow}>
          {courses.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    i === activeIndex ? colors.primary : colors.outlineVariant,
                  width: i === activeIndex ? 20 : 6,
                },
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────
function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

// ─── Styles ───────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  banner: {
    height: 170,
    justifyContent: 'flex-end',
  },
  bannerScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  bannerContent: {
    padding: 16,
  },
  bannerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 12,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  categoryCard: {
    width: 130,
    padding: 16,
    borderRadius: 20,
    justifyContent: 'space-between',
  },
  categoryIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactCategoryIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 24, // Slight squircle feel
    alignItems: 'center',
    justifyContent: 'center',
  },
  courseGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  courseGridItem: {
    width: '47%',
  },
});
