import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { NotificationAPI } from '../api/notifications';
import { queryKeys } from '../lib/queryClient';
import { useAuthStore } from '../store/authStore';
import type { NotificationCategory } from '../types/models';

export function useNotifications(filter: { category?: NotificationCategory | 'all'; unreadOnly?: boolean } = {}) {
  const userId = useAuthStore(s => s.user?.id);
  return useQuery({
    queryKey: queryKeys.notifications.list(userId ?? '', filter),
    queryFn: () => NotificationAPI.getNotifications(userId as string, filter),
    enabled: !!userId,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (notificationId: string) => NotificationAPI.markRead(notificationId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  const userId = useAuthStore(s => s.user?.id);
  return useMutation({
    mutationFn: () => NotificationAPI.markAllRead(userId as string),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

export function useArchiveNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (notificationId: string) => NotificationAPI.archive(notificationId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}
