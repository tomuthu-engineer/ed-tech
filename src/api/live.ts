import type { LiveSession } from '../types/models';
import { db } from './db';
import { ApiError, simulate } from './client';

export const LiveAPI = {
  async getSessions(): Promise<LiveSession[]> {
    return simulate(() =>
      [...db.liveSessions].sort((a, b) => (a.scheduledAt < b.scheduledAt ? -1 : 1)),
    );
  },

  async getUpcoming(): Promise<LiveSession[]> {
    return simulate(() =>
      db.liveSessions
        .filter(s => s.status !== 'ended')
        .sort((a, b) => (a.scheduledAt < b.scheduledAt ? -1 : 1)),
    );
  },

  async getSession(sessionId: string): Promise<LiveSession> {
    return simulate(() => {
      const session = db.liveSessions.find(s => s.id === sessionId);
      if (!session) throw new ApiError('NOT_FOUND', 'This live session could not be found.');
      return session;
    });
  },

  async join(sessionId: string): Promise<{ joined: true; joinToken: string }> {
    return simulate(() => {
      const session = db.liveSessions.find(s => s.id === sessionId);
      if (!session) throw new ApiError('NOT_FOUND', 'This live session could not be found.');
      session.participantsCount += 1;
      return { joined: true, joinToken: `mocklive.${sessionId}.${Date.now()}` };
    });
  },
};
