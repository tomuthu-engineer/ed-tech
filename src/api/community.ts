import type { Comment, Post, PostType } from '../types/models';
import { db, findUser } from './db';
import { ApiError, simulate } from './client';
import { networkConfig } from './config';

export type FeedFilter = 'forYou' | 'following' | 'trending';

export type PostsPage = {
  items: Post[];
  nextCursor: number | null;
};

function sortedFeed(filter: FeedFilter): Post[] {
  let items = [...db.posts];
  if (filter === 'following') items = items.filter(p => p.isFollowingAuthor);
  if (filter === 'trending') items = items.filter(p => p.isTrending);
  return items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export const CommunityAPI = {
  async getPosts(filter: FeedFilter = 'forYou', cursor = 0): Promise<PostsPage> {
    return simulate(() => {
      const feed = sortedFeed(filter);
      const pageSize = networkConfig.paginationPageSize;
      const items = feed.slice(cursor, cursor + pageSize);
      const nextCursor = cursor + pageSize < feed.length ? cursor + pageSize : null;
      return { items, nextCursor };
    });
  },

  async getPost(postId: string): Promise<Post> {
    return simulate(() => {
      const post = db.posts.find(p => p.id === postId);
      if (!post) throw new ApiError('NOT_FOUND', 'This post could not be found.');
      return post;
    });
  },

  async createPost(input: {
    authorId: string;
    text: string;
    type?: PostType;
    images?: string[];
    courseId?: string | null;
  }): Promise<Post> {
    return simulate(() => {
      const author = findUser(input.authorId);
      const post: Post = {
        id: `post_${Date.now()}`,
        authorId: author.id,
        authorName: author.name,
        authorAvatarUrl: author.avatarUrl,
        authorHeadline: author.headline,
        courseId: input.courseId ?? null,
        communityName: 'General Discussion',
        type: input.images?.length ? (input.images.length > 1 ? 'carousel' : 'image') : (input.type ?? 'text'),
        text: input.text,
        images: input.images ?? [],
        videoThumbnailUrl: null,
        likesCount: 0,
        commentsCount: 0,
        isLiked: false,
        isBookmarked: false,
        isFollowingAuthor: true,
        isTrending: false,
        tags: [],
        createdAt: new Date().toISOString(),
      };
      db.posts.unshift(post);
      return post;
    });
  },

  async likePost(postId: string): Promise<{ isLiked: boolean; likesCount: number }> {
    return simulate(
      () => {
        const post = db.posts.find(p => p.id === postId);
        if (!post) throw new ApiError('NOT_FOUND', 'This post could not be found.');
        post.isLiked = !post.isLiked;
        post.likesCount += post.isLiked ? 1 : -1;
        return { isLiked: post.isLiked, likesCount: post.likesCount };
      },
      { skipRandomFailure: true },
    );
  },

  async bookmarkPost(postId: string): Promise<{ isBookmarked: boolean }> {
    return simulate(
      () => {
        const post = db.posts.find(p => p.id === postId);
        if (!post) throw new ApiError('NOT_FOUND', 'This post could not be found.');
        post.isBookmarked = !post.isBookmarked;
        return { isBookmarked: post.isBookmarked };
      },
      { skipRandomFailure: true },
    );
  },

  async followAuthor(postId: string): Promise<{ isFollowing: boolean }> {
    return simulate(() => {
      const post = db.posts.find(p => p.id === postId);
      if (!post) throw new ApiError('NOT_FOUND', 'This post could not be found.');
      post.isFollowingAuthor = !post.isFollowingAuthor;
      db.posts.filter(p => p.authorId === post.authorId).forEach(p => (p.isFollowingAuthor = post.isFollowingAuthor));
      return { isFollowing: post.isFollowingAuthor };
    });
  },

  async getComments(postId: string): Promise<Comment[]> {
    return simulate(() =>
      db.comments
        .filter(c => c.postId === postId)
        .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1)),
    );
  },

  async addComment(input: {
    postId: string;
    authorId: string;
    text: string;
    parentId?: string | null;
  }): Promise<Comment> {
    return simulate(() => {
      const author = findUser(input.authorId);
      const post = db.posts.find(p => p.id === input.postId);
      if (!post) throw new ApiError('NOT_FOUND', 'This post could not be found.');

      const comment: Comment = {
        id: `comment_${Date.now()}`,
        postId: input.postId,
        parentId: input.parentId ?? null,
        authorId: author.id,
        authorName: author.name,
        authorAvatarUrl: author.avatarUrl,
        text: input.text,
        likesCount: 0,
        isLiked: false,
        createdAt: new Date().toISOString(),
      };
      db.comments.push(comment);
      post.commentsCount += 1;
      return comment;
    });
  },

  async likeComment(commentId: string): Promise<{ isLiked: boolean; likesCount: number }> {
    return simulate(
      () => {
        const comment = db.comments.find(c => c.id === commentId);
        if (!comment) throw new ApiError('NOT_FOUND', 'This comment could not be found.');
        comment.isLiked = !comment.isLiked;
        comment.likesCount += comment.isLiked ? 1 : -1;
        return { isLiked: comment.isLiked, likesCount: comment.likesCount };
      },
      { skipRandomFailure: true },
    );
  },
};
