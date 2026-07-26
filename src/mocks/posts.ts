import type { Post, PostType } from '../types/models';
import { avatarImage, coverImage, isoDaysFromNow, nextId, pick, pickMany, randomInt } from './generators';
import { firstNames, headlines, lastNames, postDetails, postTemplates, postTopics } from './seedContent';
import { courses } from './courses';

const POST_COUNT = 50;

const authorPool = Array.from({ length: 22 }, () => {
  const id = nextId('author');
  return {
    id,
    name: `${pick(firstNames)} ${pick(lastNames)}`,
    avatarUrl: avatarImage(id),
    headline: pick(headlines),
  };
});

function typeForIndex(): PostType {
  const roll = randomInt(1, 100);
  if (roll <= 55) return 'text';
  if (roll <= 80) return 'image';
  if (roll <= 92) return 'carousel';
  return 'video';
}

function buildText(): string {
  const template = pick(postTemplates);
  return template
    .replace('{topic}', pick(postTopics))
    .replace('{detail}', pick(postDetails))
    .replace('{n}', String(randomInt(3, 60)));
}

export const posts: Post[] = Array.from({ length: POST_COUNT }, (_, i) => {
  const author = pick(authorPool);
  const type = typeForIndex();
  const linkedCourse = randomInt(0, 100) < 65 ? pick(courses) : null;
  const id = nextId('post');
  const imageCount = type === 'carousel' ? randomInt(2, 4) : type === 'image' ? 1 : 0;

  return {
    id,
    authorId: author.id,
    authorName: author.name,
    authorAvatarUrl: author.avatarUrl,
    authorHeadline: author.headline,
    courseId: linkedCourse?.id ?? null,
    communityName: linkedCourse ? `${linkedCourse.title} Community` : 'General Discussion',
    type,
    text: buildText(),
    images: Array.from({ length: imageCount }, (__, imgIndex) => coverImage(`${id}-img-${imgIndex}`, 800, 800)),
    videoThumbnailUrl: type === 'video' ? coverImage(`${id}-video`, 800, 450) : null,
    likesCount: randomInt(0, 480),
    commentsCount: 0, // filled in by comments.ts
    isLiked: randomInt(0, 100) < 20,
    isBookmarked: randomInt(0, 100) < 12,
    isFollowingAuthor: randomInt(0, 100) < 30,
    isTrending: randomInt(0, 100) < 15,
    tags: pickMany(postTopics, randomInt(0, 2)),
    createdAt: isoDaysFromNow(-randomInt(0, 30), randomInt(7, 22)),
  };
}).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

export function getPost(id: string): Post | undefined {
  return posts.find(p => p.id === id);
}
