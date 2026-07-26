import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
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
import { useProfile, useLearningStats, useAchievements, useCertificates } from '../../hooks/useProfile';
import { useBookmarkedCourses, useCoursesByIds } from '../../hooks/useCourses';
import { useLesson } from '../../hooks/useLessons';
import { useAuthStore } from '../../store/authStore';
import type { Achievement } from '../../types/models';
import type { HomeStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<HomeStackParamList, 'ProfileMain'>;

const TABS = ['Completed', 'Bookmarks', 'Downloads', 'Certificates'];

const tierColor: Record<Achievement['tier'], string> = {
  bronze: '#B87333',
  silver: '#9AA3AF',
  gold: '#D4AF37',
  platinum: '#8B7BFF',
};

export function ProfileScreen({ navigation }: Props) {
  const theme = useTheme();
  const profileQuery = useProfile();
  const statsQuery = useLearningStats();
  const achievementsQuery = useAchievements();
  const certificatesQuery = useCertificates();
  const bookmarkedQuery = useBookmarkedCourses();
  const completedIds = useAuthStore(s => s.user?.completedCourseIds ?? []);
  const downloadedIds = useAuthStore(s => s.user?.downloadedLessonIds ?? []);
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

      <View style={[styles.statsGrid, { marginTop: theme.spacing.xl }]}>
        <StatTile icon="flame" label="Day streak" value={String(statsQuery.data?.streakDays ?? user.streakDays)} />
        <StatTile icon="badgeCheck" label="Level" value={String(statsQuery.data?.level ?? user.level)} />
        <StatTile icon="learning" label="Completed" value={String(statsQuery.data?.coursesCompleted ?? user.completedCourseIds.length)} />
        <StatTile icon="certificate" label="Certificates" value={String(statsQuery.data?.certificatesEarned ?? user.certificateIds.length)} />
      </View>

      <View style={{ marginTop: theme.spacing.xxl }}>
        <Text style={[theme.typography.title3, { color: theme.colors.onSurface, marginBottom: theme.spacing.md }]}>Achievements</Text>
        {achievementsQuery.isLoading ? (
          <Skeleton height={90} radius={16} />
        ) : (achievementsQuery.data ?? []).length === 0 ? (
          <Text style={[theme.typography.bodySmall, { color: theme.colors.onSurfaceVariant }]}>
            Complete lessons and courses to start earning badges.
          </Text>
        ) : (
          <FlatList
            data={achievementsQuery.data}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={a => a.id}
            contentContainerStyle={{ gap: 12 }}
            renderItem={({ item }) => <AchievementBadge achievement={item} />}
          />
        )}
      </View>

      <View style={{ marginTop: theme.spacing.xxl }}>
        <Tabs tabs={TABS} activeIndex={tab} onChange={setTab} scrollable />
      </View>

      <View style={{ marginTop: theme.spacing.lg, gap: 12 }}>
        {tab === 0 && <CourseGrid courses={completedQuery.data} isLoading={completedQuery.isLoading} onPress={openCourse} emptyText="No completed courses yet." />}
        {tab === 1 && <CourseGrid courses={bookmarkedQuery.data} isLoading={bookmarkedQuery.isLoading} onPress={openCourse} emptyText="Bookmark courses to find them here." />}
        {tab === 2 && <DownloadsList lessonIds={downloadedIds} />}
        {tab === 3 && <CertificatesList certificates={certificatesQuery.data} isLoading={certificatesQuery.isLoading} />}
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

function AchievementBadge({ achievement }: { achievement: Achievement }) {
  const theme = useTheme();
  const color = tierColor[achievement.tier];
  return (
    <View style={styles.badgeItem}>
      <View style={[styles.badgeCircle, { backgroundColor: `${color}22`, borderColor: color }]}>
        <Icon name={achievement.iconName as IconName} size={22} color={color} />
      </View>
      <Text style={[theme.typography.labelSmall, { color: theme.colors.onSurface, textAlign: 'center' }]} numberOfLines={2}>
        {achievement.title}
      </Text>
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

function DownloadsList({ lessonIds }: { lessonIds: string[] }) {
  if (lessonIds.length === 0) return <EmptyState icon="download" title="No downloads" description="Lessons you download for offline viewing show up here." />;
  return (
    <View style={{ gap: 8 }}>
      {lessonIds.map(id => (
        <DownloadedLessonRow key={id} lessonId={id} />
      ))}
    </View>
  );
}

function DownloadedLessonRow({ lessonId }: { lessonId: string }) {
  const theme = useTheme();
  const lessonQuery = useLesson(lessonId);
  if (!lessonQuery.data) return <Skeleton height={48} radius={12} />;

  return (
    <View style={[styles.downloadRow, { backgroundColor: theme.colors.surfaceContainerLow, borderRadius: theme.radius.md }]}>
      <Icon name="download" size={16} color={theme.colors.primary} />
      <Text style={[theme.typography.bodyMedium, { color: theme.colors.onSurface, flex: 1 }]} numberOfLines={1}>
        {lessonQuery.data.title}
      </Text>
    </View>
  );
}

function CertificatesList({
  certificates,
  isLoading,
}: {
  certificates: import('../../types/models').Certificate[] | undefined;
  isLoading: boolean;
}) {
  const theme = useTheme();
  if (isLoading) return <Skeleton height={100} radius={16} />;
  if (!certificates || certificates.length === 0) {
    return <EmptyState icon="certificate" title="No certificates yet" description="Finish a course to earn your first certificate." />;
  }

  return (
    <View style={{ gap: 12 }}>
      {certificates.map(cert => (
        <View key={cert.id} style={[styles.certCard, { backgroundColor: theme.colors.primaryContainer, borderRadius: theme.radius.lg }]}>
          <Icon name="certificate" size={22} color={theme.colors.onPrimaryContainer} />
          <View style={{ flex: 1 }}>
            <Text style={[theme.typography.labelLarge, { color: theme.colors.onPrimaryContainer }]}>{cert.courseTitle}</Text>
            <Text style={[theme.typography.caption, { color: theme.colors.onPrimaryContainer, marginTop: 2 }]}>
              Issued {new Date(cert.issuedAt).toLocaleDateString()} · {cert.credentialId}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 },
  header: { alignItems: 'center', marginTop: 8 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statTile: { width: '47%', padding: 14 },
  badgeItem: { alignItems: 'center', width: 76, gap: 6 },
  badgeCircle: { width: 56, height: 56, borderRadius: 28, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  downloadRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  certCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
});
