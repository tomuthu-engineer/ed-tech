import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CommunityAPI, type FeedFilter, type PostsPage } from '../api/community';
import { queryKeys } from '../lib/queryClient';
import { useAuthStore } from '../store/authStore';
import type { Post } from '../types/models';

export function useCommunityFeed(filter: FeedFilter) {
  return useInfiniteQuery({
    queryKey: queryKeys.community.feed(filter),
    queryFn: ({ pageParam }) => CommunityAPI.getPosts(filter, pageParam),
    initialPageParam: 0,
    getNextPageParam: lastPage => lastPage.nextCursor,
  });
}

export function usePost(postId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.community.post(postId ?? ''),
    queryFn: () => CommunityAPI.getPost(postId as string),
    enabled: !!postId,
  });
}

export function useComments(postId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.community.comments(postId ?? ''),
    queryFn: () => CommunityAPI.getComments(postId as string),
    enabled: !!postId,
  });
}

function patchPostInFeedCaches(queryClient: ReturnType<typeof useQueryClient>, postId: string, patch: Partial<Post>) {
  const filters: FeedFilter[] = ['forYou', 'following', 'trending'];
  filters.forEach(filter => {
    queryClient.setQueryData<{ pages: PostsPage[]; pageParams: unknown[] } | undefined>(
      queryKeys.community.feed(filter),
      old => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map(page => ({
            ...page,
            items: page.items.map(p => (p.id === postId ? { ...p, ...patch } : p)),
          })),
        };
      },
    );
  });
  queryClient.setQueryData<Post | undefined>(queryKeys.community.post(postId), old =>
    old ? { ...old, ...patch } : old,
  );
}

export function useLikePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (post: Post) => CommunityAPI.likePost(post.id),
    onMutate: async (post: Post) => {
      const optimisticPatch = { isLiked: !post.isLiked, likesCount: post.likesCount + (post.isLiked ? -1 : 1) };
      patchPostInFeedCaches(queryClient, post.id, optimisticPatch);
      return { postId: post.id, previous: { isLiked: post.isLiked, likesCount: post.likesCount } };
    },
    onError: (_err, _post, context) => {
      if (context) patchPostInFeedCaches(queryClient, context.postId, context.previous);
    },
  });
}

export function useBookmarkPost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (post: Post) => CommunityAPI.bookmarkPost(post.id),
    onMutate: async (post: Post) => {
      patchPostInFeedCaches(queryClient, post.id, { isBookmarked: !post.isBookmarked });
    },
  });
}

export function useFollowAuthor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (post: Post) => CommunityAPI.followAuthor(post.id),
    onMutate: async (post: Post) => {
      patchPostInFeedCaches(queryClient, post.id, { isFollowingAuthor: !post.isFollowingAuthor });
    },
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();
  const userId = useAuthStore(s => s.user?.id);

  return useMutation({
    mutationFn: (input: { text: string; images?: string[] }) =>
      CommunityAPI.createPost({ authorId: userId as string, text: input.text, images: input.images }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community', 'feed'] });
    },
  });
}

export function useAddComment(postId: string) {
  const queryClient = useQueryClient();
  const userId = useAuthStore(s => s.user?.id);

  return useMutation({
    mutationFn: (input: { text: string; parentId?: string | null }) =>
      CommunityAPI.addComment({ postId, authorId: userId as string, text: input.text, parentId: input.parentId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.community.comments(postId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.community.post(postId) });
      queryClient.invalidateQueries({ queryKey: ['community', 'feed'] });
    },
  });
}

export function useLikeComment(postId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => CommunityAPI.likeComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.community.comments(postId) });
    },
  });
}
