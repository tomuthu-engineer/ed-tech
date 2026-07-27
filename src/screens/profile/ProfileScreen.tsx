import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../theme';
import { Screen } from '../../components/layout/Screen';
import { Avatar } from '../../components/primitives/Avatar';
import { Button } from '../../components/primitives/Button';
import { IconButton } from '../../components/primitives/IconButton';
import { Icon, type IconName } from '../../components/icon/Icon';
import { Tabs } from '../../components/primitives/Tabs';
import { CourseCard } from '../../components/cards/CourseCard';
import { Skeleton } from '../../components/primitives/Skeleton';
import { EmptyState } from '../../components/feedback/EmptyState';
import { useProfile } from '../../hooks/useProfile';
import { useBookmarkedCourses, useCoursesByIds } from '../../hooks/useCourses';
import { useAuthStore } from '../../store/authStore';
import type { HomeStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<HomeStackParamList, 'ProfileMain'>;

const TABS = ['Completed', 'Bookmarks'];

export function ProfileScreen({ navigation }: Props) {
  const theme = useTheme();
  const profileQuery = useProfile();
  const bookmarkedQuery = useBookmarkedCourses();
  const completedIds = useAuthStore(s => s.user?.completedCourseIds ?? []);
  const completedQuery = useCoursesByIds(completedIds);

  const [tab, setTab] = useState(0);

  const openCourse = (courseId: string) => navigation.navigate('CourseDetails', { courseId });

  if (profileQuery.isLoading || !profileQuery.data) {
    return (
      <Screen>
        <Skeleton height={140} radius={20} />
      </Screen>
    );
  }

  const user = profileQuery.data;

  return (
    <Screen scroll padded={false} contentStyle={{ paddingHorizontal: theme.screenPadding, paddingBottom: 40 }}>
      <View style={styles.topBar}>
        <Text style={[theme.typography.largeTitle, { color: theme.colors.onSurface }]}>Profile</Text>
        <IconButton name="settings" accessibilityLabel="Settings" variant="tonal" onPress={() => navigation.navigate('Settings')} />
      </View>

      <View style={styles.header}>
        <Avatar uri={user.avatarUrl} name={user.name} size={80} />
        <Text style={[theme.typography.title1, { color: theme.colors.onSurface, marginTop: theme.spacing.md }]}>{user.name}</Text>
        <Text style={[theme.typography.bodyMedium, { color: theme.colors.onSurfaceVariant }]}>{user.headline}</Text>
        {!!user.location && (
          <View style={styles.locationRow}>
            <Icon name="globe" size={13} color={theme.colors.onSurfaceVariant} />
            <Text style={[theme.typography.bodySmall, { color: theme.colors.onSurfaceVariant }]}>{user.location}</Text>
          </View>
        )}
        <Button label="Edit profile" variant="outlined" onPress={() => navigation.navigate('EditProfile')} style={{ marginTop: theme.spacing.md }} />
      </View>

      <View style={[styles.statsRow, { marginTop: theme.spacing.xl }]}>
        <StatTile icon="learning" label="Completed" value={String(completedIds.length)} />
        <StatTile icon="bookmark" label="Bookmarks" value={String(bookmarkedQuery.data?.length ?? 0)} />
        <StatTile icon="people" label="Followers" value={String(user.followersCount)} />
        <StatTile icon="community" label="Following" value={String(user.followingCount)} />
      </View>

      <View style={{ marginTop: theme.spacing.xxl }}>
        <Tabs tabs={TABS} activeIndex={tab} onChange={setTab} />
      </View>

      <View style={{ marginTop: theme.spacing.lg, gap: 12 }}>
        {tab === 0 && <CourseGrid courses={completedQuery.data} isLoading={completedQuery.isLoading} onPress={openCourse} emptyText="No completed courses yet." />}
        {tab === 1 && <CourseGrid courses={bookmarkedQuery.data} isLoading={bookmarkedQuery.isLoading} onPress={openCourse} emptyText="Bookmark courses to find them here." />}
      </View>
    </Screen>
  );
}

function StatTile({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.statTile, { backgroundColor: theme.colors.surfaceContainerLow, borderRadius: theme.radius.lg }]}>
      <Icon name={icon} size={18} color={theme.colors.primary} />
      <Text style={[theme.typography.title3, { color: theme.colors.onSurface, marginTop: 6 }]}>{value}</Text>
      <Text style={[theme.typography.caption, { color: theme.colors.onSurfaceVariant }]}>{label}</Text>
    </View>
  );
}

function CourseGrid({
  courses,
  isLoading,
  onPress,
  emptyText,
}: {
  courses: import('../../types/models').Course[] | undefined;
  isLoading: boolean;
  onPress: (id: string) => void;
  emptyText: string;
}) {
  if (isLoading) return <Skeleton height={160} radius={16} />;
  if (!courses || courses.length === 0) return <EmptyState icon="learning" title="Nothing here yet" description={emptyText} />;

  return (
    <View style={styles.grid}>
      {courses.map(course => (
        <CourseCard key={course.id} course={course} onPress={() => onPress(course.id)} width={168} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 },
  header: { alignItems: 'center', marginTop: 8 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statTile: { width: '47%', padding: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
