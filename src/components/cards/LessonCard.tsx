import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme, absoluteFillStyle } from '../../theme';
import { Icon, type IconName } from '../icon/Icon';
import type { Lesson } from '../../types/models';

type LessonCardProps = {
  lesson: Lesson;
  index: number;
  onPress: () => void;
  isCompleted?: boolean;
  isLocked?: boolean;
  isDownloaded?: boolean;
  isActive?: boolean;
};

const typeIcon: Record<Lesson['type'], IconName> = {
  video: 'playCircle',
  quiz: 'checklist',
  reading: 'fileText',
};

export function LessonCard({ lesson, index, onPress, isCompleted, isLocked, isDownloaded, isActive }: LessonCardProps) {
  const theme = useTheme();
  const { colors } = theme;

  return (
    <Pressable
      onPress={onPress}
      disabled={isLocked}
      accessibilityRole="button"
      accessibilityLabel={`${lesson.title}, lesson ${index + 1}${isCompleted ? ', completed' : ''}${isLocked ? ', locked' : ''}`}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: isActive ? theme.colors.primaryContainer : 'transparent',
          borderRadius: theme.radius.md,
          padding: theme.spacing.sm,
          opacity: pressed ? 0.7 : isLocked ? 0.5 : 1,
        },
      ]}
    >
      <View>
        <Image source={{ uri: lesson.thumbnailUrl }} style={[styles.thumb, { borderRadius: theme.radius.sm }]} />
        <View style={styles.thumbOverlay}>
          <Icon name={isLocked ? 'lock' : typeIcon[lesson.type]} size={16} color="#FFFFFF" />
        </View>
      </View>

      <View style={{ flex: 1 }}>
        <Text style={[theme.typography.labelSmall, { color: colors.onSurfaceVariant }]}>
          Lesson {index + 1} · {formatDuration(lesson.durationSeconds)}
        </Text>
        <Text
          style={[theme.typography.bodyLarge, { color: isActive ? colors.onPrimaryContainer : colors.onSurface, marginTop: 2 }]}
          numberOfLines={2}
        >
          {lesson.title}
        </Text>
      </View>

      <View style={{ alignItems: 'center', gap: 4 }}>
        {isCompleted && <Icon name="checkCircle" size={20} color={colors.success} />}
        {isDownloaded && <Icon name="download" size={16} color={colors.onSurfaceVariant} />}
      </View>
    </Pressable>
  );
}

function formatDuration(seconds: number) {
  const minutes = Math.round(seconds / 60);
  return `${minutes} min`;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumb: { width: 72, height: 48 },
  thumbOverlay: {
    ...absoluteFillStyle,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 8,
  },
});
