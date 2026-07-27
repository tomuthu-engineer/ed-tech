import React, { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { Icon } from '../icon/Icon';
import { Avatar } from '../primitives/Avatar';
import { Button } from '../primitives/Button';
import type { LiveSession } from '../../types/models';

type LiveClassCardProps = {
  session: LiveSession;
  onPress: () => void;
  onJoin?: () => void;
  width?: number | '100%';
};

export function LiveClassCard({ session, onPress, onJoin, width = '100%' }: LiveClassCardProps) {
  const theme = useTheme();
  const { colors } = theme;
  const isLive = session.status === 'live';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${session.title}, ${isLive ? 'live now' : 'upcoming live class'}`}
      style={[
        styles.card,
        { width, backgroundColor: colors.surfaceContainerLow, borderRadius: theme.radius.lg, padding: theme.spacing.md },
      ]}
    >
      <View>
        <Image source={{ uri: session.coverImageUrl }} style={[styles.image, { borderRadius: theme.radius.md }]} />
        <View style={styles.badgeRow}>
          {isLive ? <LivePulseBadge /> : <ScheduleBadge scheduledAt={session.scheduledAt} />}
        </View>
      </View>

      <View style={{ marginTop: theme.spacing.sm, gap: 6 }}>
        <Text style={[theme.typography.title3, { color: colors.onSurface }]} numberOfLines={2}>
          {session.title}
        </Text>
        <View style={styles.instructorRow}>
          <Avatar uri={session.instructor.avatarUrl} name={session.instructor.name} size={22} />
          <Text style={[theme.typography.bodySmall, { color: colors.onSurfaceVariant }]} numberOfLines={1}>
            {session.instructor.name}
          </Text>
          <View style={styles.metaDot} />
          <Icon name="people" size={13} color={colors.onSurfaceVariant} />
          <Text style={[theme.typography.bodySmall, { color: colors.onSurfaceVariant }]}>{session.participantsCount}</Text>
        </View>

        {onJoin && (
          <Button
            label={isLive ? 'Join now' : 'Set reminder'}
            onPress={onJoin}
            variant={isLive ? 'filled' : 'tonal'}
            leftIcon={isLive ? 'live' : 'calendar'}
            fullWidth
            style={{ marginTop: 4 }}
          />
        )}
      </View>
    </Pressable>
  );
}

function LivePulseBadge() {
  const theme = useTheme();
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withRepeat(withTiming(1.6, { duration: 900 }), -1, true);
  }, [scale]);

  const dotStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }], opacity: 2 - scale.value }));

  return (
    <View style={[styles.badge, { backgroundColor: theme.colors.live }]}>
      <View style={styles.pulseWrap}>
        <Animated.View style={[styles.pulseDot, dotStyle, { backgroundColor: theme.colors.onLive }]} />
        <View style={[styles.pulseCore, { backgroundColor: theme.colors.onLive }]} />
      </View>
      <Text style={[theme.typography.labelSmall, { color: theme.colors.onLive }]}>LIVE</Text>
    </View>
  );
}

function ScheduleBadge({ scheduledAt }: { scheduledAt: string }) {
  const theme = useTheme();
  const label = useCountdownLabel(scheduledAt);

  return (
    <View style={[styles.badge, { backgroundColor: theme.colors.overlay }]}>
      <Icon name="clock" size={12} color="#FFFFFF" />
      <Text style={[theme.typography.labelSmall, { color: '#FFFFFF' }]}>{label}</Text>
    </View>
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
  if (diffMs <= 0) return 'Starting soon';
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs / (1000 * 60)) % 60);
  if (hours >= 24) return new Date(scheduledAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  if (hours > 0) return `In ${hours}h ${minutes}m`;
  return `In ${minutes}m`;
}

const styles = StyleSheet.create({
  card: {},
  image: { width: '100%', height: 140 },
  badgeRow: { position: 'absolute', top: 10, left: 10 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  instructorRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#8888', marginHorizontal: 2 },
  pulseWrap: { width: 8, height: 8, alignItems: 'center', justifyContent: 'center' },
  pulseDot: { position: 'absolute', width: 8, height: 8, borderRadius: 4 },
  pulseCore: { width: 6, height: 6, borderRadius: 3 },
});
