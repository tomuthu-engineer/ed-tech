import React, { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { Icon } from '../icon/Icon';
import { Avatar } from '../primitives/Avatar';
import { usePressScale } from '../primitives/usePressScale';
import type { LiveSession } from '../../types/models';

type UpcomingClassCardProps = {
  session: LiveSession;
  onPress: () => void;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function UpcomingClassCard({ session, onPress }: UpcomingClassCardProps) {
  const theme = useTheme();
  const { colors } = theme;
  const { style: animStyle, onPressIn, onPressOut } = usePressScale(0.97);
  const isLive = session.status === 'live';
  const countdownLabel = useCountdownLabel(session.scheduledAt);

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      accessibilityRole="button"
      accessibilityLabel={`${session.title}, ${isLive ? 'live now' : 'upcoming live class'}`}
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
              source={{ uri: session.coverImageUrl }}
              style={[styles.thumb, { borderRadius: theme.radius.md }]}
            />
            {/* Status badge on thumbnail */}
            {isLive ? (
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: colors.live, borderRadius: theme.radius.xs },
                ]}
              >
                <Icon name="live" size={10} color={colors.onLive} />
                <Text style={[theme.typography.labelSmall, { color: colors.onLive, fontSize: 9 }]}>
                  LIVE
                </Text>
              </View>
            ) : (
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: colors.overlay, borderRadius: theme.radius.xs },
                ]}
              >
                <Text style={[theme.typography.labelSmall, { color: '#FFFFFF', fontSize: 9 }]}>
                  {countdownLabel}
                </Text>
              </View>
            )}
          </View>

          {/* Session details */}
          <View style={styles.infoCol}>
            <Text
              style={[theme.typography.title3, { color: colors.onSurface }]}
              numberOfLines={2}
            >
              {session.title}
            </Text>

            {/* Instructor row */}
            <View style={[styles.instructorRow, { marginTop: 6 }]}>
              <Avatar uri={session.instructor.avatarUrl} name={session.instructor.name} size={20} />
              <Text
                style={[theme.typography.bodySmall, { color: colors.onSurfaceVariant }]}
                numberOfLines={1}
              >
                {session.instructor.name}
              </Text>
            </View>

            {/* Meta row */}
            <View style={[styles.metaRow, { marginTop: 6 }]}>
              <Icon name="clock" size={13} color={colors.onSurfaceVariant} />
              <Text style={[theme.typography.caption, { color: colors.onSurfaceVariant }]}>
                {session.durationMinutes} min
              </Text>
              <View style={styles.metaDot} />
              <Icon name="people" size={13} color={colors.onSurfaceVariant} />
              <Text style={[theme.typography.caption, { color: colors.onSurfaceVariant }]}>
                {session.participantsCount}
              </Text>
            </View>
          </View>
        </View>

        {/* Bottom: schedule info */}
        <View
          style={[
            styles.scheduleRow,
            {
              marginTop: theme.spacing.md,
              backgroundColor: isLive ? colors.errorContainer : colors.primaryContainer,
              borderRadius: theme.radius.sm,
              paddingHorizontal: theme.spacing.sm,
              paddingVertical: theme.spacing.xs + 2,
            },
          ]}
        >
          <Icon
            name={isLive ? 'live' : 'calendar'}
            size={14}
            color={isLive ? colors.onErrorContainer : colors.onPrimaryContainer}
          />
          <Text
            style={[
              theme.typography.labelSmall,
              {
                color: isLive ? colors.onErrorContainer : colors.onPrimaryContainer,
                marginLeft: 4,
              },
            ]}
          >
            {isLive ? 'Happening now' : formatSchedule(session.scheduledAt)}
          </Text>
        </View>
      </View>
    </AnimatedPressable>
  );
}

function useCountdownLabel(scheduledAt: string) {
  const [label, setLabel] = useState(() => formatCountdown(scheduledAt));

  useEffect(() => {
    const interval = setInterval(() => setLabel(formatCountdown(scheduledAt)), 30_000);
    return () => clearInterval(interval);
  }, [scheduledAt]);

  return label;
}

function formatCountdown(scheduledAt: string) {
  const diffMs = new Date(scheduledAt).getTime() - Date.now();
  if (diffMs <= 0) return 'Soon';
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs / (1000 * 60)) % 60);
  if (hours >= 24) return new Date(scheduledAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  if (hours > 0) return `In ${hours}h ${minutes}m`;
  return `In ${minutes}m`;
}

function formatSchedule(scheduledAt: string) {
  const date = new Date(scheduledAt);
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const timeStr = date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

  if (date.toDateString() === now.toDateString()) {
    return `Today at ${timeStr}`;
  }
  if (date.toDateString() === tomorrow.toDateString()) {
    return `Tomorrow at ${timeStr}`;
  }
  const dateStr = date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  return `${dateStr} at ${timeStr}`;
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
  statusBadge: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  infoCol: {
    flex: 1,
    justifyContent: 'center',
  },
  instructorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
