import { useMutation, useQuery } from '@tanstack/react-query';
import { LiveAPI } from '../api/live';
import { queryKeys } from '../lib/queryClient';

export function useUpcomingLiveSessions() {
  return useQuery({ queryKey: queryKeys.live.upcoming, queryFn: LiveAPI.getUpcoming });
}

export function useLiveSession(sessionId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.live.detail(sessionId ?? ''),
    queryFn: () => LiveAPI.getSession(sessionId as string),
    enabled: !!sessionId,
    refetchInterval: 30_000,
  });
}

export function useJoinLiveSession() {
  return useMutation({
    mutationFn: (sessionId: string) => LiveAPI.join(sessionId),
  });
}
