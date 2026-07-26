import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LessonAPI } from '../api/lessons';
import { queryKeys } from '../lib/queryClient';
import { useAuthStore } from '../store/authStore';

export function useLessons(courseId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.lessons.forCourse(courseId ?? ''),
    queryFn: () => LessonAPI.getLessons(courseId as string),
    enabled: !!courseId,
  });
}

export function useLesson(lessonId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.lessons.detail(lessonId ?? ''),
    queryFn: () => LessonAPI.getLesson(lessonId as string),
    enabled: !!lessonId,
  });
}

export function useMarkLessonComplete() {
  const queryClient = useQueryClient();
  const userId = useAuthStore(s => s.user?.id);

  return useMutation({
    mutationFn: ({ courseId, lessonId }: { courseId: string; lessonId: string }) =>
      LessonAPI.markComplete(userId as string, courseId, lessonId),
    onSuccess: (_enrollment, { courseId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.courses.enrollment(userId ?? '', courseId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.courses.enrolled(userId ?? '') });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.stats(userId ?? '') });
    },
  });
}

export function useUpdateLastPosition() {
  const userId = useAuthStore(s => s.user?.id);
  return useMutation({
    mutationFn: ({ courseId, lessonId }: { courseId: string; lessonId: string }) =>
      LessonAPI.updateLastPosition(userId as string, courseId, lessonId),
  });
}

export function useToggleLessonDownload() {
  const userId = useAuthStore(s => s.user?.id);
  return useMutation({
    mutationFn: (lessonId: string) => LessonAPI.toggleDownload(userId as string, lessonId),
  });
}
