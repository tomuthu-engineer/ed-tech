import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ProfileAPI } from '../api/profile';
import { queryKeys } from '../lib/queryClient';
import { useAuthStore } from '../store/authStore';
import type { User } from '../types/models';

export function useProfile(userId?: string) {
  const currentUserId = useAuthStore(s => s.user?.id);
  const id = userId ?? currentUserId;
  return useQuery({
    queryKey: queryKeys.profile.detail(id ?? ''),
    queryFn: () => ProfileAPI.getProfile(id as string),
    enabled: !!id,
  });
}

export function useLearningStats() {
  const userId = useAuthStore(s => s.user?.id);
  return useQuery({
    queryKey: queryKeys.profile.stats(userId ?? ''),
    queryFn: () => ProfileAPI.getLearningStats(userId as string),
    enabled: !!userId,
  });
}

export function useCertificates() {
  const userId = useAuthStore(s => s.user?.id);
  return useQuery({
    queryKey: queryKeys.profile.certificates(userId ?? ''),
    queryFn: () => ProfileAPI.getCertificates(userId as string),
    enabled: !!userId,
  });
}

export function useAchievements() {
  const userId = useAuthStore(s => s.user?.id);
  return useQuery({
    queryKey: queryKeys.profile.achievements(userId ?? ''),
    queryFn: () => ProfileAPI.getAchievements(userId as string),
    enabled: !!userId,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const userId = useAuthStore(s => s.user?.id);
  const updateStoredUser = useAuthStore(s => s.updateUser);

  return useMutation({
    mutationFn: (patch: Partial<Pick<User, 'name' | 'headline' | 'bio' | 'location' | 'avatarUrl'>>) =>
      ProfileAPI.updateProfile(userId as string, patch),
    onSuccess: user => {
      updateStoredUser(user);
      queryClient.setQueryData(queryKeys.profile.detail(userId ?? ''), user);
    },
  });
}
