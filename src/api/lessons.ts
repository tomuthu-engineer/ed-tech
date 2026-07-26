import type { Enrollment, Lesson } from '../types/models';
import { getLesson as findLesson, getLessonsForCourse } from '../mocks/lessons';
import { db, findEnrollment } from './db';
import { ApiError, simulate } from './client';

export const LessonAPI = {
  async getLessons(courseId: string): Promise<Lesson[]> {
    return simulate(() => getLessonsForCourse(courseId));
  },

  async getLesson(lessonId: string): Promise<Lesson> {
    return simulate(() => {
      const lesson = findLesson(lessonId);
      if (!lesson) throw new ApiError('NOT_FOUND', 'This lesson could not be found.');
      return lesson;
    });
  },

  async markComplete(userId: string, courseId: string, lessonId: string): Promise<Enrollment> {
    return simulate(() => {
      const enrollment = findEnrollment(userId, courseId);
      if (!enrollment) throw new ApiError('VALIDATION', 'Enroll in this course before tracking progress.');

      if (!enrollment.completedLessonIds.includes(lessonId)) {
        enrollment.completedLessonIds.push(lessonId);
      }
      enrollment.lastLessonId = lessonId;

      const totalLessons = getLessonsForCourse(courseId).length;
      enrollment.progress = totalLessons ? enrollment.completedLessonIds.length / totalLessons : 0;

      if (enrollment.progress >= 1 && !enrollment.completedAt) {
        enrollment.completedAt = new Date().toISOString();
        const user = db.users.find(u => u.id === userId);
        if (user && !user.completedCourseIds.includes(courseId)) user.completedCourseIds.push(courseId);
      }

      return enrollment;
    });
  },

  async updateLastPosition(userId: string, courseId: string, lessonId: string): Promise<Enrollment> {
    return simulate(
      () => {
        const enrollment = findEnrollment(userId, courseId);
        if (!enrollment) throw new ApiError('VALIDATION', 'Enroll in this course before tracking progress.');
        enrollment.lastLessonId = lessonId;
        return enrollment;
      },
      { skipRandomFailure: true },
    );
  },

  async toggleDownload(userId: string, lessonId: string): Promise<{ downloaded: boolean }> {
    return simulate(() => {
      const user = db.users.find(u => u.id === userId);
      if (!user) throw new ApiError('UNAUTHORIZED', 'Please sign in to download lessons.');

      const index = user.downloadedLessonIds.indexOf(lessonId);
      if (index >= 0) {
        user.downloadedLessonIds.splice(index, 1);
        return { downloaded: false };
      }
      user.downloadedLessonIds.push(lessonId);
      return { downloaded: true };
    });
  },
};
