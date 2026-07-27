import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View, Dimensions } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../theme';
import { Screen } from '../../components/layout/Screen';
import { IconButton } from '../../components/primitives/IconButton';
import { CourseCard } from '../../components/cards/CourseCard';
import { Skeleton } from '../../components/primitives/Skeleton';
import { EmptyState } from '../../components/feedback/EmptyState';
import { ErrorState } from '../../components/feedback/ErrorState';
import { Icon, type IconName } from '../../components/icon/Icon';
import { useCourses } from '../../hooks/useCourses';
import type { HomeStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<HomeStackParamList, 'Category'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');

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

export function CategoryScreen({ route, navigation }: Props) {
  const { category } = route.params;
  const theme = useTheme();
  const { colors } = theme;
  
  const coursesQuery = useCourses();

  const filteredCourses = useMemo(() => {
    const list = coursesQuery.data ?? [];
    return list.filter(c => c.category === category);
  }, [coursesQuery.data, category]);

  const style = CATEGORY_MAP[category] || DEFAULT_CATEGORY_STYLE;

  const openCourse = (courseId: string) => navigation.navigate('CourseDetails', { courseId });

  const renderHeader = () => {
    const cardBg = theme.isDark ? colors.surfaceContainerHigh : style.bg;
    const textColor = theme.isDark ? colors.onSurface : style.color;
    const iconBg = theme.isDark ? colors.surfaceContainerHighest : '#ffffff99';

    return (
      <View style={styles.listHeader}>
        {/* Top Bar */}
        <View style={[styles.topBar, { paddingHorizontal: theme.screenPadding }]}>
          <IconButton
            name="arrowLeft"
            variant="tonal"
            accessibilityLabel="Go back"
            onPress={() => navigation.goBack()}
          />
        </View>

        {/* Dynamic Category Hero */}
        <View style={{ paddingHorizontal: theme.screenPadding, marginTop: theme.spacing.md, marginBottom: theme.spacing.xl }}>
          <View style={[styles.heroCard, { backgroundColor: cardBg }]}>
            <View style={[styles.heroIconWrap, { backgroundColor: iconBg }]}>
              <Icon name={style.icon} size={36} color={style.color} />
            </View>
            <View style={{ marginLeft: 16, flex: 1 }}>
              <Text style={[theme.typography.title3, { color: textColor, fontWeight: '800' }]} numberOfLines={2}>
                {category}
              </Text>
              <Text style={[theme.typography.bodySmall, { color: theme.isDark ? colors.onSurfaceVariant : style.color, marginTop: 4, opacity: 0.8 }]}>
                {filteredCourses.length} {filteredCourses.length === 1 ? 'course' : 'courses'} available
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <Screen padded={false}>
      <FlatList
        data={filteredCourses}
        keyExtractor={item => item.id}
        numColumns={2}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={{ paddingBottom: 40 }}
        columnWrapperStyle={{ gap: 16, paddingHorizontal: theme.screenPadding, marginBottom: 16 }}
        ListEmptyComponent={
          coursesQuery.isLoading ? (
            <View style={[styles.grid, { paddingHorizontal: theme.screenPadding }]}>
              {[0, 1, 2, 3].map(i => (
                <View key={i} style={styles.gridItem}>
                  <Skeleton height={140} radius={20} />
                  <Skeleton height={16} radius={4} style={{ marginTop: 12 }} />
                  <Skeleton height={14} radius={4} style={{ marginTop: 6, width: '70%' }} />
                </View>
              ))}
            </View>
          ) : coursesQuery.isError ? (
            <ErrorState error={coursesQuery.error} onRetry={coursesQuery.refetch} />
          ) : (
            <EmptyState
              icon="search"
              title="No courses found"
              description={`We couldn't find any courses for ${category}.`}
            />
          )
        }
        renderItem={({ item }) => (
          <View style={styles.gridItem}>
            <CourseCard course={item} onPress={() => openCourse(item.id)} width="100%" />
          </View>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  listHeader: {
    paddingBottom: 8,
  },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 24,
  },
  heroIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  gridItem: {
    flex: 1,
    maxWidth: '48%',
  },
});
