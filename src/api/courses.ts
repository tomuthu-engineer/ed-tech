import type { Course, Enrollment, Review } from '../types/models';
import { courses as allCourses, getCourse as findCourse } from '../mocks/courses';
import { getModulesForCourse } from '../mocks/modules';
import { getLessonsForCourse } from '../mocks/lessons';
import { reviewsByCourse } from '../mocks/reviews';
import { getUpcomingOrLive } from '../mocks/liveSessions';
import { db, findEnrollment } from './db';
import { ApiError, simulate } from './client';
import type { CourseId } from '../mocks/ids';

export type CourseFilters = {
  query?: string;
  category?: string;
  level?: Course['level'];
};

export const CourseAPI = {
  async getCourses(filters: CourseFilters = {}): Promise<Course[]> {
    return simulate(() => {
      let results = allCourses;
      if (filters.category) results = results.filter(c => c.category === filters.category);
      if (filters.level) results = results.filter(c => c.level === filters.level);
      if (filters.query) {
        const q = filters.query.trim().toLowerCase();
        results = results.filter(
          c =>
            c.title.toLowerCase().includes(q) ||
            c.subtitle.toLowerCase().includes(q) ||
            c.tags.some(t => t.toLowerCase().includes(q)) ||
            c.instructor.name.toLowerCase().includes(q),
        );
      }
      return results;
    });
  },

  async getFeatured(): Promise<Course[]> {
    return simulate(() => allCourses.filter(c => c.isFeatured));
  },

  async getTrending(): Promise<Course[]> {
    return simulate(() => allCourses.filter(c => c.isTrending));
  },

  async getCourse(courseId: string): Promise<Course> {
    return simulate(() => {
      const course = findCourse(courseId);
      if (!course) throw new ApiError('NOT_FOUND', 'This course could not be found.');
      return course;
    });
  },

  async getCurriculum(courseId: string) {
    return simulate(() => ({
      modules: getModulesForCourse(courseId),
      lessons: getLessonsForCourse(courseId),
    }));
  },

  async getReviews(courseId: string): Promise<Review[]> {
    return simulate(() => reviewsByCourse[courseId as CourseId] ?? []);
  },

  async getLiveSessionsForCourse(courseId: string) {
    return simulate(() => getUpcomingOrLive().filter(s => s.courseId === courseId));
  },

  async getEnrollment(userId: string, courseId: string): Promise<Enrollment | null> {
    return simulate(() => findEnrollment(userId, courseId) ?? null, { skipRandomFailure: true });
  },

  async getEnrolledCourses(userId: string): Promise<Course[]> {
    return simulate(() => {
      const ids = db.enrollments.filter(e => e.userId === userId).map(e => e.courseId);
      return allCourses.filter(c => ids.includes(c.id));
    });
  },

  async getBookmarkedCourses(userId: string): Promise<Course[]> {
    return simulate(() => {
      const user = db.users.find(u => u.id === userId);
      return allCourses.filter(c => user?.bookmarkedCourseIds.includes(c.id));
    });
  },

  async getCoursesByIds(ids: string[]): Promise<Course[]> {
    return simulate(() => ids.map(id => allCourses.find(c => c.id === id)).filter((c): c is Course => !!c));
  },

  async enroll(userId: string, courseId: string): Promise<Enrollment> {
    return simulate(() => {
      const existing = findEnrollment(userId, courseId);
      if (existing) return existing;

      const user = db.users.find(u => u.id === userId);
      if (!user) throw new ApiError('UNAUTHORIZED', 'Please sign in to enroll.');

      const enrollment: Enrollment = {
        userId,
        courseId,
        progress: 0,
        lastLessonId: null,
        completedLessonIds: [],
        enrolledAt: new Date().toISOString(),
        completedAt: null,
      };
      db.enrollments.push(enrollment);
      if (!user.enrolledCourseIds.includes(courseId)) user.enrolledCourseIds.push(courseId);
      return enrollment;
    });
  },

  async toggleBookmark(userId: string, courseId: string): Promise<{ bookmarked: boolean }> {
    return simulate(() => {
      const user = db.users.find(u => u.id === userId);
      if (!user) throw new ApiError('UNAUTHORIZED', 'Please sign in to bookmark courses.');

      const index = user.bookmarkedCourseIds.indexOf(courseId);
      if (index >= 0) {
        user.bookmarkedCourseIds.splice(index, 1);
        return { bookmarked: false };
      }
      user.bookmarkedCourseIds.push(courseId);
      return { bookmarked: true };
    });
  },
};
