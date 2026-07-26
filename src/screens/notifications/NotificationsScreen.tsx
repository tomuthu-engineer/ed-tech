import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../theme';
import { Screen } from '../../components/layout/Screen';
import { Chip } from '../../components/primitives/Chip';
import { IconButton } from '../../components/primitives/IconButton';
import { Icon, type IconName } from '../../components/icon/Icon';
import { Skeleton } from '../../components/primitives/Skeleton';
import { EmptyState } from '../../components/feedback/EmptyState';
import { ErrorState } from '../../components/feedback/ErrorState';
import {
  useArchiveNotification,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '../../hooks/useNotifications';
import type { AppNotification, NotificationCategory } from '../../types/models';
import type { HomeStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<HomeStackParamList, 'Notifications'>;

const FILTERS: { label: string; value: NotificationCategory | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Course', value: 'course' },
  { label: 'Live', value: 'live' },
  { label: 'Community', value: 'community' },
  { label: 'System', value: 'system' },
];

const categoryIcon: Record<NotificationCategory, IconName> = {
  course: 'learning',
  live: 'live',
  community: 'community',
  system: 'sparkles',
};

export function NotificationsScreen({ navigation }: Props) {
  const theme = useTheme();
  const [category, setCategory] = useState<NotificationCategory | 'all'>('all');
  const [unreadOnly, setUnreadOnly] = useState(false);

  const notificationsQuery = useNotifications({ category, unreadOnly });
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const archive = useArchiveNotification();

  const unreadCount = (notificationsQuery.data ?? []).filter(n => !n.isRead).length;

  const handlePress = (notification: AppNotification) => {
    if (!notification.isRead) markRead.mutate(notification.id);
    if ((notification.category === 'course' || notification.category === 'live') && notification.relatedId) {
      navigation.navigate('CourseDetails', { courseId: notification.relatedId });
    }
  };

  return (
    <Screen padded={false}>
      <View style={{ paddingHorizontal: theme.screenPadding, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <IconButton name="arrowLeft" accessibilityLabel="Go back" onPress={() => navigation.goBack()} />
          <Text style={[theme.typography.largeTitle, { color: theme.colors.onSurface }]}>Notifications</Text>
        </View>
        {unreadCount > 0 && (
          <Pressable onPress={() => markAllRead.mutate()} hitSlop={8}>
            <Text style={[theme.typography.labelLarge, { color: theme.colors.primary }]}>Mark all read</Text>
          </Pressable>
        )}
      </View>

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={FILTERS}
        keyExtractor={f => f.value}
        style={{ marginTop: 12, flexGrow: 0 }}
        contentContainerStyle={{ paddingHorizontal: theme.screenPadding, gap: 8 }}
        renderItem={({ item }) => <Chip label={item.label} selected={category === item.value} onPress={() => setCategory(item.value)} />}
        ListFooterComponent={
          <Chip label={unreadOnly ? 'Unread only ✓' : 'Unread only'} selected={unreadOnly} onPress={() => setUnreadOnly(v => !v)} />
        }
        ListFooterComponentStyle={{ marginLeft: 4 }}
      />

      {notificationsQuery.isLoading ? (
        <View style={{ padding: theme.screenPadding, gap: 12 }}>
          {[0, 1, 2, 3].map(i => (
            <Skeleton key={i} height={64} radius={16} />
          ))}
        </View>
      ) : notificationsQuery.isError ? (
        <ErrorState error={notificationsQuery.error} onRetry={notificationsQuery.refetch} />
      ) : (notificationsQuery.data ?? []).length === 0 ? (
        <EmptyState icon="notifications" title="You’re all caught up" description="New notifications will show up here." />
      ) : (
        <FlatList
          data={notificationsQuery.data}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: theme.screenPadding, gap: 8, paddingBottom: 100 }}
          renderItem={({ item }) => (
            <NotificationRow item={item} onPress={() => handlePress(item)} onArchive={() => archive.mutate(item.id)} />
          )}
        />
      )}
    </Screen>
  );
}

function NotificationRow({ item, onPress, onArchive }: { item: AppNotification; onPress: () => void; onArchive: () => void }) {
  const theme = useTheme();
  const { colors } = theme;

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.row,
        {
          backgroundColor: item.isRead ? colors.surface : colors.primaryContainer,
          borderRadius: theme.radius.lg,
          padding: theme.spacing.md,
          borderWidth: item.isRead ? 1 : 0,
          borderColor: colors.outlineVariant,
        },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: item.isRead ? colors.surfaceContainerHigh : colors.surface, borderRadius: theme.radius.full }]}>
        <Icon name={categoryIcon[item.category]} size={18} color={item.isRead ? colors.onSurfaceVariant : colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[theme.typography.labelLarge, { color: item.isRead ? colors.onSurface : colors.onPrimaryContainer }]} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={[theme.typography.bodySmall, { color: item.isRead ? colors.onSurfaceVariant : colors.onPrimaryContainer, marginTop: 2 }]} numberOfLines={2}>
          {item.body}
        </Text>
        <Text style={[theme.typography.caption, { color: colors.onSurfaceVariant, marginTop: 4 }]}>{timeAgo(item.createdAt)}</Text>
      </View>
      <IconButton name="close" accessibilityLabel="Archive notification" size={14} onPress={onArchive} style={{ width: 28, height: 28 }} />
    </Pressable>
  );
}

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  iconWrap: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
});
