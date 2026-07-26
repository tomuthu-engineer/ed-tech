import type { AccountSettings, Comment, Enrollment, Post, User } from '../types/models';
import { certificates as seedCertificates } from '../mocks/certificates';
import { comments as seedComments } from '../mocks/comments';
import { courses } from '../mocks/courses';
import { liveSessions as seedLiveSessions } from '../mocks/liveSessions';
import { getLessonsForCourse } from '../mocks/lessons';
import { notifications as seedNotifications } from '../mocks/notifications';
import { posts as seedPosts } from '../mocks/posts';
import { users as seedUsers } from '../mocks/users';

/**
 * In-memory "runtime database" for the mock backend. Seeded once from `src/mocks/*`
 * (pure fixtures) and then mutated by the api/*.ts modules as the user interacts with
 * the app (likes, enrollments, comments, notification read-state, profile edits...).
 * This is the only place that holds mutable mock state — everything else derives from it.
 */
function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

export const db = {
  users: clone(seedUsers) as User[],
  posts: clone(seedPosts) as Post[],
  comments: clone(seedComments) as Comment[],
  notifications: clone(seedNotifications),
  certificates: clone(seedCertificates),
  liveSessions: clone(seedLiveSessions),
  enrollments: buildInitialEnrollments(),
  settingsByUser: new Map<string, AccountSettings>(),
};

const defaultSettings: AccountSettings = {
  language: 'en',
  notificationsEnabled: { course: true, live: true, community: true, system: true },
  privacy: { publicProfile: true, showLearningActivity: true },
};

export function getSettingsFor(userId: string): AccountSettings {
  if (!db.settingsByUser.has(userId)) {
    db.settingsByUser.set(userId, clone(defaultSettings));
  }
  return db.settingsByUser.get(userId)!;
}

function buildInitialEnrollments(): Enrollment[] {
  const enrollments: Enrollment[] = [];

  for (const user of seedUsers) {
    for (const courseId of user.enrolledCourseIds) {
      const course = courses.find(c => c.id === courseId);
      const isCompleted = user.completedCourseIds.includes(courseId);
      const lessonIds = course ? getLessonIdsForCourseFromModules(courseId) : [];
      const completedCount = isCompleted ? lessonIds.length : Math.floor(lessonIds.length * randomProgressRatio());

      enrollments.push({
        userId: user.id,
        courseId,
        progress: lessonIds.length ? completedCount / lessonIds.length : 0,
        lastLessonId: lessonIds[Math.max(0, completedCount - 1)] ?? null,
        completedLessonIds: lessonIds.slice(0, completedCount),
        enrolledAt: user.joinedAt,
        completedAt: isCompleted ? new Date().toISOString() : null,
      });
    }
  }

  return enrollments;
}

function getLessonIdsForCourseFromModules(courseId: string): string[] {
  return getLessonsForCourse(courseId).map(l => l.id);
}

function randomProgressRatio(): number {
  return 0.15 + Math.random() * 0.6;
}

export function findUser(userId: string): User {
  const user = db.users.find(u => u.id === userId);
  if (!user) throw new Error(`Unknown user: ${userId}`);
  return user;
}

export function findEnrollment(userId: string, courseId: string): Enrollment | undefined {
  return db.enrollments.find(e => e.userId === userId && e.courseId === courseId);
}
