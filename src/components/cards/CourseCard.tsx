import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { Icon } from '../icon/Icon';
import { IconButton } from '../primitives/IconButton';
import { LinearProgress } from '../primitives/ProgressBar';
import { usePressScale } from '../primitives/usePressScale';
import type { Course } from '../../types/models';

type CourseCardProps = {
  course: Course;
  onPress: () => void;
  progress?: number;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
  width?: number | '100%';
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function CourseCard({ course, onPress, progress, isBookmarked, onToggleBookmark, width = 240 }: CourseCardProps) {
  const theme = useTheme();
  const { colors } = theme;
  const { style, onPressIn, onPressOut } = usePressScale(0.97);

  const imageHeight = typeof width === 'number' ? width * 0.55 : 180;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      accessibilityRole="button"
      accessibilityLabel={`${course.title}, ${course.level}, rated ${course.rating} out of 5`}
      style={[style, { width }]}
    >
      <View style={{ borderRadius: theme.radius.lg, overflow: 'hidden', backgroundColor: colors.surfaceContainerLow }}>
        <View>
          <Image source={{ uri: course.coverImageUrl }} style={[styles.image, { height: imageHeight }]} />
          {onToggleBookmark && (
            <IconButton
              name="bookmark"
              accessibilityLabel={isBookmarked ? 'Remove bookmark' : 'Bookmark course'}
              variant="filled"
              size={16}
              onPress={onToggleBookmark}
              color={isBookmarked ? colors.primary : colors.onSurface}
              iconFilled={isBookmarked}
              style={[styles.bookmark, { backgroundColor: colors.surface, width: 32, height: 32 }]}
            />
          )}
          <View style={[styles.levelBadge, { backgroundColor: colors.overlay, borderRadius: theme.radius.sm }]}>
            <Text style={[theme.typography.labelSmall, { color: '#FFFFFF' }]}>{course.level}</Text>
          </View>
        </View>

        <View style={{ padding: theme.spacing.md, gap: 6 }}>
          <Text style={[theme.typography.labelMedium, { color: colors.primary }]} numberOfLines={1}>
            {course.category}
          </Text>
          <Text style={[theme.typography.title3, { color: colors.onSurface }]} numberOfLines={2}>
            {course.title}
          </Text>
          <Text style={[theme.typography.bodySmall, { color: colors.onSurfaceVariant }]} numberOfLines={1}>
            {course.instructor.name}
          </Text>

          <View style={styles.metaRow}>
            <Icon name="star" size={14} color={colors.warning} />
            <Text style={[theme.typography.labelMedium, { color: colors.onSurface }]}>{course.rating}</Text>
            <Text style={[theme.typography.bodySmall, { color: colors.onSurfaceVariant }]}>
              ({formatCount(course.ratingCount)})
            </Text>
            <View style={styles.metaDot} />
            <Icon name="clock" size={14} color={colors.onSurfaceVariant} />
            <Text style={[theme.typography.bodySmall, { color: colors.onSurfaceVariant }]}>{course.durationHours}h</Text>
          </View>

          {typeof progress === 'number' && (
            <View style={{ marginTop: 4, gap: 4 }}>
              <LinearProgress progress={progress} height={6} />
              <Text style={[theme.typography.caption, { color: colors.onSurfaceVariant }]}>
                {Math.round(progress * 100)}% complete
              </Text>
            </View>
          )}
        </View>
      </View>
    </AnimatedPressable>
  );
}

function formatCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

const styles = StyleSheet.create({
  image: { width: '100%' },
  bookmark: { position: 'absolute', top: 10, right: 10 },
  levelBadge: { position: 'absolute', left: 10, bottom: 10, paddingHorizontal: 8, paddingVertical: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#8888', marginHorizontal: 2 },
});
