import React, { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { Screen } from '../../components/layout/Screen';
import { StickyCTA } from '../../components/layout/StickyCTA';
import { Button } from '../../components/primitives/Button';
import { IconButton } from '../../components/primitives/IconButton';
import { Badge } from '../../components/primitives/Badge';
import { Chip } from '../../components/primitives/Chip';
import { Avatar } from '../../components/primitives/Avatar';
import { Tabs } from '../../components/primitives/Tabs';
import { Icon } from '../../components/icon/Icon';
import { LessonCard } from '../../components/cards/LessonCard';
import { Skeleton } from '../../components/primitives/Skeleton';
import { ErrorState } from '../../components/feedback/ErrorState';
import {
  useCourse,
  useCourseCurriculum,
  useCourseReviews,
  useEnrollInCourse,
  useEnrollment,
  useToggleCourseBookmark,
} from '../../hooks/useCourses';
import { useAuthStore } from '../../store/authStore';
import { useRecentlyViewedStore } from '../../store/recentlyViewedStore';
import type { CourseStackParams } from '../../navigation/types';

type Props = NativeStackScreenProps<CourseStackParams, 'CourseDetails'>;

const TAB_LABELS = ['Overview', 'Curriculum', 'Reviews'];

export function CourseDetailsScreen({ navigation, route }: Props) {
  const { courseId } = route.params;
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const user = useAuthStore(s => s.user);
  const recordView = useRecentlyViewedStore(s => s.recordView);

  const courseQuery = useCourse(courseId);
  const curriculumQuery = useCourseCurriculum(courseId);
  const reviewsQuery = useCourseReviews(courseId);
  const enrollmentQuery = useEnrollment(courseId);
  const enrollMutation = useEnrollInCourse();
  const bookmarkMutation = useToggleCourseBookmark();

  const [tab, setTab] = useState(0);
  const [descExpanded, setDescExpanded] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());

  useEffect(() => {
    recordView(courseId);
  }, [courseId, recordView]);

  const isBookmarked = user?.bookmarkedCourseIds.includes(courseId) ?? false;
  const isEnrolled = !!enrollmentQuery.data;

  if (courseQuery.isLoading) {
    return (
      <Screen scroll>
        <Skeleton height={220} radius={20} />
        <View style={{ marginTop: 16, gap: 10 }}>
          <Skeleton width="60%" height={16} />
          <Skeleton width="90%" height={24} />
          <Skeleton width="40%" height={14} />
        </View>
      </Screen>
    );
  }

  if (courseQuery.isError || !courseQuery.data) {
    return (
      <Screen>
        <ErrorState error={courseQuery.error} onRetry={courseQuery.refetch} />
      </Screen>
    );
  }

  const course = courseQuery.data;
  const toggleModule = (id: string) =>
    setExpandedModules(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const goToLesson = (lessonId: string) => navigation.navigate('VideoPlayer', { courseId, lessonId });

  const handlePrimaryAction = () => {
    if (isEnrolled) {
      const firstIncomplete = curriculumQuery.data?.lessons.find(
        l => !enrollmentQuery.data?.completedLessonIds.includes(l.id),
      );
      const target = enrollmentQuery.data?.lastLessonId ?? firstIncomplete?.id ?? curriculumQuery.data?.lessons[0]?.id;
      if (target) goToLesson(target);
    } else {
      enrollMutation.mutate(courseId);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <Screen scroll padded={false} edges={[]} contentStyle={{ paddingBottom: 120 }}>
        <View>
          <Image source={{ uri: course.coverImageUrl }} style={[styles.hero, { height: 260 }]} />
          <View style={[styles.heroTopBar, { top: insets.top + 8, paddingHorizontal: theme.screenPadding }]}>
            <IconButton name="arrowLeft" accessibilityLabel="Go back" variant="filled" onPress={() => navigation.goBack()} />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <IconButton name="share" accessibilityLabel="Share course" variant="filled" onPress={() => {}} />
              <IconButton
                name="bookmark"
                accessibilityLabel={isBookmarked ? 'Remove bookmark' : 'Bookmark course'}
                variant="filled"
                iconFilled={isBookmarked}
                color={isBookmarked ? theme.colors.primary : theme.colors.onSurface}
                onPress={() => bookmarkMutation.mutate(courseId)}
              />
            </View>
          </View>
        </View>

        <View style={{ paddingHorizontal: theme.screenPadding, marginTop: theme.spacing.lg }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Badge label={course.level} tone="primary" />
            {course.isTrending && <Badge label="Trending" tone="warning" />}
          </View>

          <Text style={[theme.typography.largeTitle, { color: theme.colors.onSurface, marginTop: theme.spacing.md }]}>
            {course.title}
          </Text>
          <Text style={[theme.typography.bodyLarge, { color: theme.colors.onSurfaceVariant, marginTop: 4 }]}>
            {course.subtitle}
          </Text>

          <Pressable style={styles.instructorRow} onPress={() => {}}>
            <Avatar uri={course.instructor.avatarUrl} name={course.instructor.name} size={40} />
            <View style={{ flex: 1 }}>
              <Text style={[theme.typography.labelLarge, { color: theme.colors.onSurface }]}>{course.instructor.name}</Text>
              <Text style={[theme.typography.bodySmall, { color: theme.colors.onSurfaceVariant }]}>{course.instructor.title}</Text>
            </View>
          </Pressable>

          <View style={styles.statsRow}>
            <Stat icon="star" label={`${course.rating} (${formatCount(course.ratingCount)})`} />
            <Stat icon="people" label={`${formatCount(course.studentsCount)} students`} />
            <Stat icon="clock" label={`${course.durationHours}h`} />
            <Stat icon="layers" label={`${course.lessonsCount} lessons`} />
          </View>
        </View>

        <View style={{ marginTop: theme.spacing.xl, paddingHorizontal: theme.screenPadding }}>
          <Tabs tabs={TAB_LABELS} activeIndex={tab} onChange={setTab} />
        </View>

        <View style={{ paddingHorizontal: theme.screenPadding, marginTop: theme.spacing.lg }}>
          {tab === 0 && (
            <View style={{ gap: theme.spacing.xl }}>
              <View>
                <Text style={[theme.typography.title3, { color: theme.colors.onSurface, marginBottom: 8 }]}>About this course</Text>
                <Text style={[theme.typography.bodyMedium, { color: theme.colors.onSurfaceVariant }]} numberOfLines={descExpanded ? undefined : 4}>
                  {course.description}
                </Text>
                <Pressable onPress={() => setDescExpanded(v => !v)} hitSlop={8}>
                  <Text style={[theme.typography.labelLarge, { color: theme.colors.primary, marginTop: 6 }]}>
                    {descExpanded ? 'Show less' : 'Read more'}
                  </Text>
                </Pressable>
              </View>

              <View>
                <Text style={[theme.typography.title3, { color: theme.colors.onSurface, marginBottom: 10 }]}>What you’ll learn</Text>
                <View style={{ gap: 10 }}>
                  {course.whatYouWillLearn.map(item => (
                    <View key={item} style={styles.learnRow}>
                      <Icon name="checkCircle" size={18} color={theme.colors.success} />
                      <Text style={[theme.typography.bodyMedium, { color: theme.colors.onSurface, flex: 1 }]}>{item}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View>
                <Text style={[theme.typography.title3, { color: theme.colors.onSurface, marginBottom: 10 }]}>Resources</Text>
                <View style={{ gap: 8 }}>
                  {course.resources.map(res => (
                    <View key={res.id} style={[styles.resourceRow, { backgroundColor: theme.colors.surfaceContainerLow, borderRadius: theme.radius.md }]}>
                      <Icon name={res.type === 'link' ? 'link' : res.type === 'code' ? 'fileText' : 'fileText'} size={18} color={theme.colors.onSurfaceVariant} />
                      <Text style={[theme.typography.bodyMedium, { color: theme.colors.onSurface, flex: 1 }]}>{res.title}</Text>
                      {res.sizeLabel && <Text style={[theme.typography.caption, { color: theme.colors.onSurfaceVariant }]}>{res.sizeLabel}</Text>}
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.tagsRow}>
                {course.tags.map(tag => (
                  <Chip key={tag} label={tag} size="sm" />
                ))}
              </View>
            </View>
          )}

          {tab === 1 && (
            <View style={{ gap: theme.spacing.sm }}>
              {curriculumQuery.isLoading ? (
                <Skeleton height={200} radius={16} />
              ) : (
                curriculumQuery.data?.modules.map((module, moduleIndex) => {
                  const isOpen = expandedModules.has(module.id) || moduleIndex === 0;
                  const moduleLessons = curriculumQuery.data!.lessons.filter(l => l.moduleId === module.id);
                  return (
                    <View key={module.id}>
                      <Pressable onPress={() => toggleModule(module.id)} style={styles.moduleHeader}>
                        <Text style={[theme.typography.title3, { color: theme.colors.onSurface, flex: 1 }]}>
                          {moduleIndex + 1}. {module.title}
                        </Text>
                        <Icon name={isOpen ? 'chevronUp' : 'chevronDown'} size={18} color={theme.colors.onSurfaceVariant} />
                      </Pressable>
                      {isOpen && (
                        <View style={{ gap: 4 }}>
                          {moduleLessons.map((lesson, i) => (
                            <LessonCard
                              key={lesson.id}
                              lesson={lesson}
                              index={i}
                              onPress={() => goToLesson(lesson.id)}
                              isCompleted={enrollmentQuery.data?.completedLessonIds.includes(lesson.id)}
                              isLocked={!isEnrolled && !lesson.isPreview}
                            />
                          ))}
                        </View>
                      )}
                    </View>
                  );
                })
              )}
            </View>
          )}

          {tab === 2 && (
            <View style={{ gap: theme.spacing.lg }}>
              <View style={styles.ratingSummary}>
                <Text style={[theme.typography.displayMedium, { color: theme.colors.onSurface }]}>{course.rating}</Text>
                <View>
                  <View style={{ flexDirection: 'row' }}>
                    {[1, 2, 3, 4, 5].map(i => (
                      <Icon key={i} name="star" size={16} color={i <= Math.round(course.rating) ? theme.colors.warning : theme.colors.outlineVariant} fill={i <= Math.round(course.rating) ? theme.colors.warning : 'transparent'} />
                    ))}
                  </View>
                  <Text style={[theme.typography.bodySmall, { color: theme.colors.onSurfaceVariant, marginTop: 2 }]}>
                    {formatCount(course.ratingCount)} ratings
                  </Text>
                </View>
              </View>

              {reviewsQuery.isLoading ? (
                <Skeleton height={120} radius={16} />
              ) : (
                reviewsQuery.data?.map(review => (
                  <View key={review.id} style={{ gap: 6 }}>
                    <View style={styles.reviewHeader}>
                      <Avatar uri={review.avatarUrl} name={review.userName} size={32} />
                      <View style={{ flex: 1 }}>
                        <Text style={[theme.typography.labelLarge, { color: theme.colors.onSurface }]}>{review.userName}</Text>
                        <View style={{ flexDirection: 'row' }}>
                          {[1, 2, 3, 4, 5].map(i => (
                            <Icon key={i} name="star" size={12} color={i <= review.rating ? theme.colors.warning : theme.colors.outlineVariant} fill={i <= review.rating ? theme.colors.warning : 'transparent'} />
                          ))}
                        </View>
                      </View>
                    </View>
                    <Text style={[theme.typography.bodyMedium, { color: theme.colors.onSurfaceVariant }]}>{review.comment}</Text>
                  </View>
                ))
              )}
            </View>
          )}
        </View>
      </Screen>

      <StickyCTA>
        <Button
          label={isEnrolled ? 'Continue learning' : `Enroll · ${course.priceLabel}`}
          onPress={handlePrimaryAction}
          loading={enrollMutation.isPending}
          size="lg"
          fullWidth
          rightIcon={isEnrolled ? 'chevronRight' : undefined}
        />
      </StickyCTA>
    </View>
  );
}

function Stat({ icon, label }: { icon: React.ComponentProps<typeof Icon>['name']; label: string }) {
  const theme = useTheme();
  return (
    <View style={styles.statItem}>
      <Icon name={icon} size={14} color={theme.colors.onSurfaceVariant} />
      <Text style={[theme.typography.bodySmall, { color: theme.colors.onSurfaceVariant }]}>{label}</Text>
    </View>
  );
}

function formatCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

const styles = StyleSheet.create({
  hero: { width: '100%' },
  heroTopBar: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between' },
  instructorRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 16 },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  learnRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  resourceRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  moduleHeader: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  ratingSummary: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
