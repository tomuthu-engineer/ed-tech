import type { AppNotification, NotificationCategory } from '../types/models';
import { db } from './db';
import { ApiError, simulate } from './client';

export const NotificationAPI = {
  async getNotifications(
    userId: string,
    filter: { category?: NotificationCategory | 'all'; unreadOnly?: boolean; includeArchived?: boolean } = {},
  ): Promise<AppNotification[]> {
    return simulate(() => {
      let items = db.notifications.filter(n => n.userId === userId);
      if (!filter.includeArchived) items = items.filter(n => !n.isArchived);
      if (filter.category && filter.category !== 'all') items = items.filter(n => n.category === filter.category);
      if (filter.unreadOnly) items = items.filter(n => !n.isRead);
      return items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    });
  },

  async markRead(notificationId: string): Promise<AppNotification> {
    return simulate(
      () => {
        const notification = db.notifications.find(n => n.id === notificationId);
        if (!notification) throw new ApiError('NOT_FOUND', 'Notification not found.');
        notification.isRead = true;
        return notification;
      },
      { skipRandomFailure: true },
    );
  },

  async markAllRead(userId: string): Promise<{ updated: number }> {
    return simulate(() => {
      const unread = db.notifications.filter(n => n.userId === userId && !n.isRead);
      unread.forEach(n => (n.isRead = true));
      return { updated: unread.length };
    });
  },

  async archive(notificationId: string): Promise<AppNotification> {
    return simulate(() => {
      const notification = db.notifications.find(n => n.id === notificationId);
      if (!notification) throw new ApiError('NOT_FOUND', 'Notification not found.');
      notification.isArchived = true;
      return notification;
    });
  },
};
