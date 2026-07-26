import type { Achievement, Certificate, User } from '../types/models';
import { getEarnedAchievements } from '../mocks/achievements';
import { db, findUser } from './db';
import { ApiError, simulate } from './client';

export const ProfileAPI = {
  async getProfile(userId: string): Promise<User> {
    return simulate(() => findUser(userId));
  },

  async updateProfile(userId: string, patch: Partial<Pick<User, 'name' | 'headline' | 'bio' | 'location' | 'avatarUrl'>>): Promise<User> {
    return simulate(() => {
      const user = db.users.find(u => u.id === userId);
      if (!user) throw new ApiError('UNAUTHORIZED', 'Please sign in to update your profile.');
      Object.assign(user, patch);
      return user;
    });
  },

  async getCertificates(userId: string): Promise<Certificate[]> {
    return simulate(() => db.certificates.filter(c => c.userId === userId));
  },

  async getAchievements(userId: string): Promise<Achievement[]> {
    return simulate(() => getEarnedAchievements(findUser(userId)));
  },

  async getLearningStats(userId: string) {
    return simulate(() => {
      const user = findUser(userId);
      const enrollments = db.enrollments.filter(e => e.userId === userId);
      const totalMinutesLearned = enrollments.reduce((sum, e) => sum + Math.round(e.progress * 180), 0);
      return {
        streakDays: user.streakDays,
        longestStreakDays: user.longestStreakDays,
        xp: user.xp,
        level: user.level,
        coursesEnrolled: enrollments.length,
        coursesCompleted: user.completedCourseIds.length,
        certificatesEarned: user.certificateIds.length,
        totalMinutesLearned,
      };
    });
  },
};
