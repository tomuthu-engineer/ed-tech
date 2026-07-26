import type { User } from '../types/models';
import { db } from './db';
import { ApiError, simulate } from './client';

export type Session = { user: User; token: string; refreshToken: string; expiresAt: string };

const DEMO_OTP = '123456';

function issueSession(user: User): Session {
  const payload = { sub: user.id, role: user.role, iat: Date.now() };
  // Not a real JWT (no Buffer/btoa guaranteed in the RN JS runtime) — a placeholder with the
  // same three-segment shape so auth-header wiring code doesn't need to change on backend swap.
  const encoded = encodeURIComponent(JSON.stringify(payload));
  return {
    user,
    token: `mockjwt.${encoded}.dev`,
    refreshToken: `mockrefresh.${encoded}.dev`,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
  };
}

export const AuthAPI = {
  async login(email: string, _password: string): Promise<Session> {
    return simulate(() => {
      const user = db.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!user) throw new ApiError('UNAUTHORIZED', 'No account found with that email.');
      return issueSession(user);
    });
  },

  async register(input: { name: string; email: string; password: string }): Promise<Session> {
    return simulate(() => {
      const exists = db.users.some(u => u.email.toLowerCase() === input.email.trim().toLowerCase());
      if (exists) throw new ApiError('VALIDATION', 'An account with that email already exists.');

      const user: User = {
        id: `user_${Date.now()}`,
        name: input.name,
        email: input.email,
        avatarUrl: `https://i.pravatar.cc/150?u=${encodeURIComponent(input.email)}`,
        role: 'student',
        headline: 'New Learner',
        bio: '',
        joinedAt: new Date().toISOString(),
        location: '',
        streakDays: 0,
        longestStreakDays: 0,
        xp: 0,
        level: 1,
        followersCount: 0,
        followingCount: 0,
        enrolledCourseIds: [],
        completedCourseIds: [],
        bookmarkedCourseIds: [],
        downloadedLessonIds: [],
        certificateIds: [],
      };
      db.users.push(user);
      return issueSession(user);
    });
  },

  async requestOtp(email: string): Promise<{ sent: true }> {
    return simulate(() => {
      const exists = db.users.some(u => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!exists) throw new ApiError('NOT_FOUND', 'No account found with that email.');
      return { sent: true } as const;
    });
  },

  async verifyOtp(_email: string, code: string): Promise<{ verified: true }> {
    return simulate(() => {
      if (code !== DEMO_OTP) throw new ApiError('VALIDATION', 'That code isn’t right. Try again.');
      return { verified: true } as const;
    });
  },

  async resetPassword(_email: string, _newPassword: string): Promise<{ reset: true }> {
    return simulate(() => ({ reset: true }) as const);
  },

  async restoreSession(userId: string): Promise<Session> {
    return simulate(
      () => {
        const user = db.users.find(u => u.id === userId);
        if (!user) throw new ApiError('UNAUTHORIZED', 'Session expired. Please sign in again.');
        return issueSession(user);
      },
      { skipRandomFailure: true },
    );
  },

  async logout(): Promise<{ success: true }> {
    return simulate(() => ({ success: true }) as const, { skipRandomFailure: true });
  },
};

export const DEMO_OTP_CODE = DEMO_OTP;
