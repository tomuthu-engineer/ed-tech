import type { Comment } from '../types/models';
import { avatarImage, isoDaysFromNow, nextId, pick, randomInt } from './generators';
import { commentTemplates, firstNames, lastNames } from './seedContent';
import { posts } from './posts';

const TOTAL_COMMENTS = 250;

function buildCommentText(): string {
  return pick(commentTemplates).replace('{n}', String(randomInt(3, 60)));
}

export const comments: Comment[] = [];

// Distribute ~250 comments across 50 posts, weighted so some posts have long threads and others have few.
const weights = posts.map(() => randomInt(1, 12));
const weightTotal = weights.reduce((a, b) => a + b, 0);

posts.forEach((post, index) => {
  const share = Math.max(1, Math.round((weights[index] / weightTotal) * TOTAL_COMMENTS));
  const topLevel: Comment[] = [];

  for (let i = 0; i < share; i++) {
    const authorId = nextId('commenter');
    const authorName = `${pick(firstNames)} ${pick(lastNames)}`;
    const isReply = topLevel.length > 0 && randomInt(0, 100) < 30;
    const parent = isReply ? pick(topLevel) : null;

    const comment: Comment = {
      id: nextId('comment'),
      postId: post.id,
      parentId: parent?.id ?? null,
      authorId,
      authorName,
      authorAvatarUrl: avatarImage(authorId),
      text: buildCommentText(),
      likesCount: randomInt(0, 40),
      isLiked: randomInt(0, 100) < 15,
      createdAt: isoDaysFromNow(-randomInt(0, 25), randomInt(6, 23)),
    };

    comments.push(comment);
    if (!isReply) topLevel.push(comment);
  }

  post.commentsCount = comments.filter(c => c.postId === post.id).length;
});

export function getCommentsForPost(postId: string): Comment[] {
  return comments
    .filter(c => c.postId === postId)
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
}
