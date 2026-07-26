import type { AccountSettings } from '../types/models';
import { getSettingsFor } from './db';
import { simulate } from './client';

export const SettingsAPI = {
  async getSettings(userId: string): Promise<AccountSettings> {
    return simulate(() => getSettingsFor(userId), { skipRandomFailure: true });
  },

  async updateSettings(userId: string, patch: Partial<AccountSettings>): Promise<AccountSettings> {
    return simulate(() => {
      const current = getSettingsFor(userId);
      const next: AccountSettings = {
        ...current,
        ...patch,
        notificationsEnabled: { ...current.notificationsEnabled, ...patch.notificationsEnabled },
        privacy: { ...current.privacy, ...patch.privacy },
      };
      Object.assign(current, next);
      return current;
    });
  },
};
