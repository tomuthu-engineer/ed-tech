import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../theme';
import { Screen } from '../../components/layout/Screen';
import { Tabs } from '../../components/primitives/Tabs';
import { EnrolledCourseCard } from '../../components/cards/EnrolledCourseCard';
import { UpcomingClassCard } from '../../components/cards/UpcomingClassCard';
import { Skeleton } from '../../components/primitives/Skeleton';
import { EmptyState } from '../../components/feedback/EmptyState';
import { ErrorState } from '../../components/feedback/ErrorState';
import { useEnrolledCourses, useEnrollment } from '../../hooks/useCourses';
import { useUpcomingLiveSessions } from '../../hooks/useLive';
import { useAuthStore } from '../../store/authStore';
import type { Course } from '../../types/models';
import type { LearningStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<LearningStackParamList, 'LearningMain'>;

const TABS = ['In progress', 'Upcoming', 'Completed'];

export function LearningScreen({ navigation }: Props) {
  const theme = useTheme();
  const [tabIndex, setTabIndex] = useState(0);

  const enrolledQuery = useEnrolledCourses();
  const liveQuery = useUpcomingLiveSessions();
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
                <View style={styles.list}>
                  <Skeleton height={100} radius={16} />
                  <Skeleton height={100} radius={16} />
                </View>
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
                    <InProgressCard key={course.id} course={course} onPress={() => openCourse(course.id)} />
                  ))}
                </View>
              )}
            </>
          )}

          {tabIndex === 1 && (
            <>
              {liveQuery.isLoading ? (
                <View style={styles.list}>
                  <Skeleton height={100} radius={16} />
                  <Skeleton height={100} radius={16} />
                </View>
              ) : liveQuery.isError ? (
                <ErrorState error={liveQuery.error} onRetry={liveQuery.refetch} />
              ) : upcomingLive.length === 0 ? (
                <EmptyState
                  icon="live"
                  title="No upcoming sessions"
                  description="New live classes and scheduled events will show up here."
                />
              ) : (
                <View style={styles.list}>
                  {upcomingLive.map(item => (
                    <UpcomingClassCard key={item.id} session={item} onPress={() => {}} />
                  ))}
                </View>
              )}
            </>
          )}

          {tabIndex === 2 && (
            <>
              {enrolledQuery.isLoading ? (
                <View style={styles.list}>
                  <Skeleton height={100} radius={16} />
                  <Skeleton height={100} radius={16} />
                </View>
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
                    <EnrolledCourseCard
                      key={course.id}
                      course={course}
                      onPress={() => openCourse(course.id)}
                      progress={1}
                      isCompleted
                    />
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

/** Wraps EnrolledCourseCard and fetches the per-course enrollment progress. */
function InProgressCard({ course, onPress }: { course: Course; onPress: () => void }) {
  const enrollment = useEnrollment(course.id);
  const completedCount = enrollment.data?.completedLessonIds?.length ?? 0;

  return (
    <EnrolledCourseCard
      course={course}
      onPress={onPress}
      progress={enrollment.data?.progress ?? 0}
      progressLabel={`${completedCount} of ${course.lessonsCount} lessons`}
    />
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 },
  list: { gap: 16 },
});
