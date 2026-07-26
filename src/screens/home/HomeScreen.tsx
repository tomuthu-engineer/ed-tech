import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { LiveClassCard } from '../../components/cards/LiveClassCard';
import { Skeleton } from '../../components/primitives/Skeleton';
import { EmptyState } from '../../components/feedback/EmptyState';
import { ErrorState } from '../../components/feedback/ErrorState';
import { useAuthStore } from '../../store/authStore';
import { useRecentlyViewedStore } from '../../store/recentlyViewedStore';
import {
  useEnrolledCourses,
  useEnrollment,
  useFeaturedCourses,
  useTrendingCourses,
  useCoursesByIds,
  useCourses,
} from '../../hooks/useCourses';
import { useUpcomingLiveSessions, useJoinLiveSession } from '../../hooks/useLive';
import type { Course } from '../../types/models';
import type { AppTabParamList, HomeStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<HomeStackParamList, 'HomeMain'>;

export function HomeScreen({ navigation }: Props) {
  const theme = useTheme();
  const user = useAuthStore(s => s.user);
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  // Tabs live one level up in the navigation tree; cross-tab jumps go through the parent navigator.
  const goToTab = (tab: keyof AppTabParamList) => (navigation.getParent() as any)?.navigate(tab);

  const enrolledQuery = useEnrolledCourses();
  const featuredQuery = useFeaturedCourses();
  const trendingQuery = useTrendingCourses();
  const liveQuery = useUpcomingLiveSessions();
  const joinLive = useJoinLiveSession();

  const recentIds = useRecentlyViewedStore(s => s.courseIds);
  const recentQuery = useCoursesByIds(recentIds);
  const allCoursesQuery = useCourses();

  const inProgressCourses = enrolledQuery.data ?? [];
  const recommended = (trendingQuery.data ?? []).filter(c => !inProgressCourses.some(e => e.id === c.id)).slice(0, 6);

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries();
    setRefreshing(false);
  };

  const openCourse = (courseId: string) => navigation.navigate('CourseDetails', { courseId });

  return (
    <Screen
      scroll
      padded={false}
      onRefresh={onRefresh}
      refreshing={refreshing}
      contentStyle={{ paddingHorizontal: theme.screenPadding }}
    >
      <View style={styles.header}>
        <Pressable onPress={() => navigation.navigate('ProfileMain')} style={styles.headerLeft}>
          <Avatar uri={user?.avatarUrl} name={user?.name ?? 'You'} size={44} />
          <View>
            <Text style={[theme.typography.caption, { color: theme.colors.primary, fontWeight: '600', letterSpacing: 0.5 }]}>
              {greeting().toUpperCase()}
            </Text>
            <Text style={[theme.typography.title2, { color: theme.colors.onSurface, fontWeight: '700', marginTop: 1 }]}>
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

      <View style={{ marginTop: theme.spacing.lg }}>
        <SearchBar value="" onChangeText={() => {}} onPress={() => navigation.navigate('Search')} editable={false} />
      </View>

      <View style={{ marginTop: theme.spacing.xxl }}>
        <SectionHeader title="Continue learning" subtitle="Pick up right where you left off" />
        {enrolledQuery.isLoading ? (
          <HorizontalSkeletons />
        ) : enrolledQuery.isError ? (
          <ErrorState error={enrolledQuery.error} onRetry={enrolledQuery.refetch} />
        ) : inProgressCourses.length === 0 ? (
          <EmptyState
            icon="learning"
            title="No courses yet"
            description="Enroll in a course to see your progress here."
            actionLabel="Browse courses"
            onAction={() => goToTab('LearningTab')}
          />
        ) : (
          <HorizontalCourseList courses={inProgressCourses} onPress={openCourse} withProgress />
        )}
      </View>

      <View style={{ marginTop: theme.spacing.xxl }}>
        <SectionHeader
          title="Live & upcoming"
          subtitle="Today’s schedule and what’s next"
          actionLabel="See all"
          onAction={() => goToTab('LearningTab')}
        />
        {liveQuery.isLoading ? (
          <HorizontalSkeletons />
        ) : (liveQuery.data ?? []).length === 0 ? (
          <EmptyState icon="live" title="Nothing scheduled" description="Check back soon for new live classes." />
        ) : (
          <FlatList
            data={liveQuery.data}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={item => item.id}
            contentContainerStyle={{ gap: theme.spacing.md }}
            renderItem={({ item }) => (
              <LiveClassCard session={item} onPress={() => {}} onJoin={() => joinLive.mutate(item.id)} />
            )}
          />
        )}
      </View>

      {featuredQuery.data && featuredQuery.data.length > 0 && (
        <View style={{ marginTop: theme.spacing.xxl }}>
          <SectionHeader title="Featured courses" subtitle="Hand-picked for this cohort" />
          <HorizontalCourseList courses={featuredQuery.data} onPress={openCourse} />
        </View>
      )}

      {recommended.length > 0 && (
        <View style={{ marginTop: theme.spacing.xxl }}>
          <SectionHeader title="Recommended for you" subtitle="Based on your interests" />
          <HorizontalCourseList courses={recommended} onPress={openCourse} />
        </View>
      )}

      {(recentQuery.data ?? []).length > 0 && (
        <View style={{ marginTop: theme.spacing.xxl }}>
          <SectionHeader title="Recently viewed" />
          <HorizontalCourseList courses={recentQuery.data ?? []} onPress={openCourse} />
        </View>
      )}

      <View style={{ marginTop: theme.spacing.xxl, marginBottom: theme.spacing.giant }}>
        <SectionHeader title="All courses" subtitle="Browse our complete catalog" />
        {allCoursesQuery.isLoading ? (
          <HorizontalSkeletons />
        ) : (
          <HorizontalCourseList courses={allCoursesQuery.data ?? []} onPress={openCourse} />
        )}
      </View>
    </Screen>
  );
}

function HorizontalCourseList({
  courses,
  onPress,
  withProgress,
}: {
  courses: Course[];
  onPress: (id: string) => void;
  withProgress?: boolean;
}) {
  return (
    <FlatList
      data={courses}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyExtractor={item => item.id}
      contentContainerStyle={{ gap: 12 }}
      renderItem={({ item }) =>
        withProgress ? (
          <ContinueLearningCard course={item} onPress={() => onPress(item.id)} />
        ) : (
          <CourseCard course={item} onPress={() => onPress(item.id)} />
        )
      }
    />
  );
}

function ContinueLearningCard({ course, onPress }: { course: Course; onPress: () => void }) {
  const enrollment = useEnrollment(course.id);
  return <CourseCard course={course} onPress={onPress} progress={enrollment.data?.progress ?? 0} />;
}

function HorizontalSkeletons() {
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      {[0, 1].map(i => (
        <View key={i} style={{ gap: 8 }}>
          <Skeleton width={240} height={144} radius={16} />
          <Skeleton width={180} height={14} />
          <Skeleton width={120} height={12} />
        </View>
      ))}
    </View>
  );
}




function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function firstName(name?: string) {
  if (!name) return 'there';
  return name.split(' ')[0];
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },


});
