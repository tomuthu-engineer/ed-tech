import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CourseAPI, type CourseFilters } from '../api/courses';
import { queryKeys } from '../lib/queryClient';
import { useAuthStore } from '../store/authStore';
import { useUiStore } from '../store/uiStore';

export function useCourses(filters: CourseFilters = {}) {
  return useQuery({
    queryKey: queryKeys.courses.list(filters),
    queryFn: () => CourseAPI.getCourses(filters),
  });
}

export function useFeaturedCourses() {
  return useQuery({ queryKey: queryKeys.courses.featured, queryFn: CourseAPI.getFeatured });
}

export function useTrendingCourses() {
  return useQuery({ queryKey: queryKeys.courses.trending, queryFn: CourseAPI.getTrending });
}

export function useCourse(courseId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.courses.detail(courseId ?? ''),
    queryFn: () => CourseAPI.getCourse(courseId as string),
    enabled: !!courseId,
  });
}

export function useCourseCurriculum(courseId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.courses.curriculum(courseId ?? ''),
    queryFn: () => CourseAPI.getCurriculum(courseId as string),
    enabled: !!courseId,
  });
}

export function useCourseReviews(courseId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.courses.reviews(courseId ?? ''),
    queryFn: () => CourseAPI.getReviews(courseId as string),
    enabled: !!courseId,
  });
}

export function useEnrollment(courseId: string | undefined) {
  const userId = useAuthStore(s => s.user?.id);
  return useQuery({
    queryKey: queryKeys.courses.enrollment(userId ?? '', courseId ?? ''),
    queryFn: () => CourseAPI.getEnrollment(userId as string, courseId as string),
    enabled: !!userId && !!courseId,
  });
}

export function useEnrolledCourses() {
  const userId = useAuthStore(s => s.user?.id);
  return useQuery({
    queryKey: queryKeys.courses.enrolled(userId ?? ''),
    queryFn: () => CourseAPI.getEnrolledCourses(userId as string),
    enabled: !!userId,
  });
}

export function useBookmarkedCourses() {
  const userId = useAuthStore(s => s.user?.id);
  return useQuery({
    queryKey: queryKeys.courses.bookmarked(userId ?? ''),
    queryFn: () => CourseAPI.getBookmarkedCourses(userId as string),
    enabled: !!userId,
  });
}

export function useEnrollInCourse() {
  const queryClient = useQueryClient();
  const userId = useAuthStore(s => s.user?.id);
  const showSnackbar = useUiStore(s => s.showSnackbar);

  return useMutation({
    mutationFn: (courseId: string) => CourseAPI.enroll(userId as string, courseId),
    onSuccess: (_enrollment, courseId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.courses.enrollment(userId ?? '', courseId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.courses.enrolled(userId ?? '') });
      showSnackbar({ text: 'Enrolled! Your course is ready in My Learning.', tone: 'success' });
    },
    onError: () => showSnackbar({ text: 'Couldn’t enroll right now. Please try again.', tone: 'error' }),
  });
}

export function useCoursesByIds(ids: string[]) {
  return useQuery({
    queryKey: ['courses', 'byIds', ids],
    queryFn: () => CourseAPI.getCoursesByIds(ids),
    enabled: ids.length > 0,
  });
}

export function useToggleCourseBookmark() {
  const queryClient = useQueryClient();
  const userId = useAuthStore(s => s.user?.id);

  return useMutation({
    mutationFn: (courseId: string) => CourseAPI.toggleBookmark(userId as string, courseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.courses.bookmarked(userId ?? '') });
    },
  });
}
