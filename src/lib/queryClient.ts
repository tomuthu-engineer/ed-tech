import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '../api/client';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && (error.code === 'OFFLINE' || error.code === 'UNAUTHORIZED')) return false;
        return failureCount < 2;
      },
      refetchOnReconnect: true,
    },
    mutations: {
      retry: false,
    },
  },
});

/** Centralized query key factory — keeps cache keys consistent across hooks/screens. */
export const queryKeys = {
  courses: {
    all: ['courses'] as const,
    list: (filters?: unknown) => ['courses', 'list', filters] as const,
    featured: ['courses', 'featured'] as const,
    trending: ['courses', 'trending'] as const,
    detail: (id: string) => ['courses', 'detail', id] as const,
    curriculum: (id: string) => ['courses', 'curriculum', id] as const,
    reviews: (id: string) => ['courses', 'reviews', id] as const,
    enrolled: (userId: string) => ['courses', 'enrolled', userId] as const,
    bookmarked: (userId: string) => ['courses', 'bookmarked', userId] as const,
    enrollment: (userId: string, courseId: string) => ['courses', 'enrollment', userId, courseId] as const,
  },
  lessons: {
    forCourse: (courseId: string) => ['lessons', 'course', courseId] as const,
    detail: (id: string) => ['lessons', 'detail', id] as const,
  },
  live: {
    all: ['live'] as const,
    upcoming: ['live', 'upcoming'] as const,
    detail: (id: string) => ['live', 'detail', id] as const,
  },
  community: {
    feed: (filter: string) => ['community', 'feed', filter] as const,
    post: (id: string) => ['community', 'post', id] as const,
    comments: (postId: string) => ['community', 'comments', postId] as const,
  },
  notifications: {
    list: (userId: string, filter?: unknown) => ['notifications', userId, filter] as const,
  },
  profile: {
    detail: (userId: string) => ['profile', userId] as const,
    certificates: (userId: string) => ['profile', userId, 'certificates'] as const,
    achievements: (userId: string) => ['profile', userId, 'achievements'] as const,
    stats: (userId: string) => ['profile', userId, 'stats'] as const,
  },
  settings: {
    detail: (userId: string) => ['settings', userId] as const,
  },
};
