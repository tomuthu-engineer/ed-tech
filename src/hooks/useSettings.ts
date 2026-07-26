import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SettingsAPI } from '../api/settings';
import { queryKeys } from '../lib/queryClient';
import { useAuthStore } from '../store/authStore';
import type { AccountSettings } from '../types/models';

export function useSettings() {
  const userId = useAuthStore(s => s.user?.id);
  return useQuery({
    queryKey: queryKeys.settings.detail(userId ?? ''),
    queryFn: () => SettingsAPI.getSettings(userId as string),
    enabled: !!userId,
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  const userId = useAuthStore(s => s.user?.id);

  return useMutation({
    mutationFn: (patch: Partial<AccountSettings>) => SettingsAPI.updateSettings(userId as string, patch),
    onSuccess: settings => {
      queryClient.setQueryData(queryKeys.settings.detail(userId ?? ''), settings);
    },
  });
}
