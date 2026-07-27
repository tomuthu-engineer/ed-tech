import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { Icon } from '../icon/Icon';
import { LinearProgress } from '../primitives/ProgressBar';
import { usePressScale } from '../primitives/usePressScale';
import type { Course } from '../../types/models';

type EnrolledCourseCardProps = {
  course: Course;
  onPress: () => void;
  /** 0..1 — omit or pass undefined to hide the progress bar entirely. */
  progress?: number;
  /** Label shown on the right side of the progress bar, e.g. "5 of 12 lessons". Falls back to percentage. */
  progressLabel?: string;
  /** If true, shows a "Completed" badge instead of the progress bar. */
  isCompleted?: boolean;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function EnrolledCourseCard({
  course,
  onPress,
  progress,
  progressLabel,
  isCompleted,
}: EnrolledCourseCardProps) {
  const theme = useTheme();
  const { colors } = theme;
  const { style: animStyle, onPressIn, onPressOut } = usePressScale(0.97);

  const progressPercent = typeof progress === 'number' ? Math.round(progress * 100) : 0;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      accessibilityRole="button"
      accessibilityLabel={`${course.title}, ${course.level}, ${isCompleted ? 'completed' : `${progressPercent}% complete`}`}
      style={[animStyle]}
    >
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surfaceContainerLow,
            borderRadius: theme.radius.lg,
            padding: theme.spacing.md,
          },
        ]}
      >
        {/* Top row: thumbnail + info */}
        <View style={styles.topRow}>
          {/* Thumbnail */}
          <View style={styles.thumbWrap}>
            <Image
              source={{ uri: course.coverImageUrl }}
              style={[styles.thumb, { borderRadius: theme.radius.md }]}
            />
            <View
              style={[
                styles.levelBadge,
                {
                  backgroundColor: colors.overlay,
                  borderRadius: theme.radius.xs,
                },
              ]}
            >
              <Text style={[theme.typography.labelSmall, { color: '#FFFFFF', fontSize: 9 }]}>
                {course.level}
              </Text>
            </View>
          </View>

          {/* Course details */}
          <View style={styles.infoCol}>
            <Text
              style={[theme.typography.labelSmall, { color: colors.primary }]}
              numberOfLines={1}
            >
              {course.category}
            </Text>
            <Text
              style={[theme.typography.title3, { color: colors.onSurface, marginTop: 2 }]}
              numberOfLines={2}
            >
              {course.title}
            </Text>
            <Text
              style={[theme.typography.bodySmall, { color: colors.onSurfaceVariant, marginTop: 2 }]}
              numberOfLines={1}
            >
              {course.instructor.name}
            </Text>

            {/* Meta row */}
            <View style={[styles.metaRow, { marginTop: 6 }]}>
              <Icon name="layers" size={13} color={colors.onSurfaceVariant} />
              <Text style={[theme.typography.caption, { color: colors.onSurfaceVariant }]}>
                {course.lessonsCount} lessons
              </Text>
              <View style={styles.metaDot} />
              <Icon name="clock" size={13} color={colors.onSurfaceVariant} />
              <Text style={[theme.typography.caption, { color: colors.onSurfaceVariant }]}>
                {course.durationHours}h
              </Text>
            </View>
          </View>
        </View>

        {/* Bottom: progress or completed badge */}
        {isCompleted ? (
          <View style={[styles.completedRow, { marginTop: theme.spacing.md }]}>
            <View
              style={[
                styles.completedBadge,
                {
                  backgroundColor: colors.successContainer,
                  borderRadius: theme.radius.sm,
                  paddingHorizontal: theme.spacing.sm,
                  paddingVertical: theme.spacing.xs,
                },
              ]}
            >
              <Icon name="checkCircle" size={14} color={colors.success} />
              <Text
                style={[theme.typography.labelSmall, { color: colors.onSuccessContainer, marginLeft: 4 }]}
              >
                Completed
              </Text>
            </View>
          </View>
        ) : typeof progress === 'number' ? (
          <View style={{ marginTop: theme.spacing.md, gap: 6 }}>
            <LinearProgress progress={progress} height={6} />
            <View style={styles.progressLabelRow}>
              <Text style={[theme.typography.caption, { color: colors.onSurfaceVariant }]}>
                {progressLabel ?? `${progressPercent}% complete`}
              </Text>
              <Text style={[theme.typography.caption, { color: colors.primary, fontWeight: '600' }]}>
                Continue
              </Text>
            </View>
          </View>
        ) : null}
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {},
  topRow: {
    flexDirection: 'row',
    gap: 12,
  },
  thumbWrap: {
    position: 'relative',
  },
  thumb: {
    width: 100,
    height: 72,
  },
  levelBadge: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  infoCol: {
    flex: 1,
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#8888',
    marginHorizontal: 2,
  },
  completedRow: {
    flexDirection: 'row',
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
