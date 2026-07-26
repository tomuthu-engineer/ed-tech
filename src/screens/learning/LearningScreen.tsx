import React, { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../theme';
import { Screen } from '../../components/layout/Screen';
import { Tabs } from '../../components/primitives/Tabs';
import { Avatar } from '../../components/primitives/Avatar';
import { CourseCard } from '../../components/cards/CourseCard';
import { LiveClassCard } from '../../components/cards/LiveClassCard';
import { Skeleton } from '../../components/primitives/Skeleton';
import { EmptyState } from '../../components/feedback/EmptyState';
import { ErrorState } from '../../components/feedback/ErrorState';
import { useEnrolledCourses, useEnrollment } from '../../hooks/useCourses';
import { useUpcomingLiveSessions, useJoinLiveSession } from '../../hooks/useLive';
import { useAuthStore } from '../../store/authStore';
import type { Course } from '../../types/models';
import type { LearningStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<LearningStackParamList, 'LearningMain'>;

const TABS = ['In progress', 'Upcoming', 'Completed'];

export function LearningScreen({ navigation }: Props) {
  const theme = useTheme();
  const user = useAuthStore(s => s.user);
  const [tabIndex, setTabIndex] = useState(0);

  const enrolledQuery = useEnrolledCourses();
  const liveQuery = useUpcomingLiveSessions();
  const joinLive = useJoinLiveSession();
  const completedCourseIds = useAuthStore(s => s.user?.completedCourseIds ?? []);

  const openCourse = (courseId: string) => navigation.navigate('CourseDetails', { courseId });

  const inProgress = (enrolledQuery.data ?? []).filter(c => !completedCourseIds.includes(c.id));
  const completed = (enrolledQuery.data ?? []).filter(c => completedCourseIds.includes(c.id));
  const upcomingLive = liveQuery.data ?? [];

  return (
    <Screen padded={false}>
      <View style={{ paddingHorizontal: theme.screenPadding }}>
        <View style={styles.headerRow}>
          <Text style={[theme.typography.largeTitle, { color: theme.colors.onSurface, fontWeight: '700' }]}>Learning</Text>
          <Pressable onPress={() => (navigation.getParent() as any)?.navigate('HomeTab', { screen: 'ProfileMain' })}>
            <Avatar uri={user?.avatarUrl} name={user?.name ?? 'You'} size={38} />
          </Pressable>
        </View>
        <View style={{ marginTop: theme.spacing.md }}>
          <Tabs tabs={TABS} activeIndex={tabIndex} onChange={setTabIndex} />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: theme.screenPadding, paddingTop: theme.spacing.lg, paddingBottom: 40 }}>
          {tabIndex === 0 && (
            <>
              {enrolledQuery.isLoading ? (
                <Skeleton height={160} radius={16} />
              ) : enrolledQuery.isError ? (
                <ErrorState error={enrolledQuery.error} onRetry={enrolledQuery.refetch} />
              ) : inProgress.length === 0 ? (
                <EmptyState
                  icon="learning"
                  title="No courses in progress"
                  description="Check out courses on the Home tab and start learning."
                />
              ) : (
                <View style={styles.list}>
                  {inProgress.map(course => (
                    <EnrolledCourseCard key={course.id} course={course} onPress={() => openCourse(course.id)} />
                  ))}
                </View>
              )}
            </>
          )}

          {tabIndex === 1 && (
            <>
              {liveQuery.isLoading ? (
                <Skeleton height={160} radius={16} />
              ) : liveQuery.isError ? (
                <ErrorState error={liveQuery.error} onRetry={liveQuery.refetch} />
              ) : upcomingLive.length === 0 ? (
                <EmptyState
                  icon="live"
                  title="No upcoming sessions"
                  description="New live classes and scheduled events will show up here."
                />
              ) : (
                <View style={{ gap: theme.spacing.md }}>
                  {upcomingLive.map(item => (
                    <LiveClassCard key={item.id} session={item} onPress={() => {}} onJoin={() => joinLive.mutate(item.id)} />
                  ))}
                </View>
              )}
            </>
          )}

          {tabIndex === 2 && (
            <>
              {enrolledQuery.isLoading ? (
                <Skeleton height={160} radius={16} />
              ) : enrolledQuery.isError ? (
                <ErrorState error={enrolledQuery.error} onRetry={enrolledQuery.refetch} />
              ) : completed.length === 0 ? (
                <EmptyState
                  icon="award"
                  title="No completed courses yet"
                  description="Finish your courses to see your accomplishments here."
                />
              ) : (
                <View style={styles.list}>
                  {completed.map(course => (
                    <CourseCard key={course.id} course={course} onPress={() => openCourse(course.id)} progress={1} width="100%" />
                  ))}
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

function EnrolledCourseCard({ course, onPress }: { course: Course; onPress: () => void }) {
  const enrollment = useEnrollment(course.id);
  return <CourseCard course={course} onPress={onPress} progress={enrollment.data?.progress ?? 0} width="100%" />;
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 },
  list: { gap: 16 },
});
