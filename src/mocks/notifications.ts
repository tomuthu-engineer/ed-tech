import type { AppNotification, NotificationCategory } from '../types/models';
import { isoDaysFromNow, nextId, pick, randomInt } from './generators';
import { notificationTemplates } from './seedContent';
import { courses } from './courses';
import { CURRENT_USER_ID } from './users';

const TOTAL = 40;
const categories: NotificationCategory[] = ['course', 'live', 'community', 'system'];
const names = ['Rohan Verma', 'Meera Iyer', 'Karan Malhotra', 'Sara Fernandes', 'Naomi Reyes'];

function fill(text: string) {
  return text
    .replace('{course}', pick(courses).title)
    .replace('{n}', String(randomInt(2, 5)))
    .replace('{pct}', String(randomInt(20, 90)))
    .replace('{name}', pick(names));
}

export const notifications: AppNotification[] = Array.from({ length: TOTAL }, (_, i) => {
  const category = categories[i % categories.length];
  const template = pick(notificationTemplates[category]);
  const daysAgo = randomInt(0, 21);

  return {
    id: nextId('notif'),
    userId: CURRENT_USER_ID,
    category,
    title: fill(template.title),
    body: fill(template.body),
    iconName: template.icon,
    isRead: daysAgo > 2 ? randomInt(0, 100) < 80 : randomInt(0, 100) < 25,
    isArchived: daysAgo > 14 && randomInt(0, 100) < 30,
    createdAt: isoDaysFromNow(-daysAgo, randomInt(7, 22)),
    relatedId: category === 'course' || category === 'live' ? pick(courses).id : null,
  };
}).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

export function getNotificationsForUser(userId: string): AppNotification[] {
  return notifications.filter(n => n.userId === userId);
}
