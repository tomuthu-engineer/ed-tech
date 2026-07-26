import type { Review } from '../types/models';
import { avatarImage, isoDaysFromNow, nextId, pick, randomInt } from './generators';
import { firstNames, lastNames } from './seedContent';
import { COURSE_IDS, type CourseId } from './ids';

const reviewComments = [
  'The pacing was perfect for someone learning this for the first time.',
  'Instructor explains the "why" behind every decision, not just the "how". Loved it.',
  'Some sections felt a bit fast, but the projects tied everything together well.',
  'Best course I\'ve taken on this topic. Immediately applied it at work.',
  'Clear structure, practical examples, and the live Q&A recordings were a huge bonus.',
  'Exactly what I needed to pass my interview. Highly recommend.',
  'A few lessons could use updated examples, but overall excellent content.',
  'The capstone project made everything click. Worth every minute.',
];

export const reviewsByCourse: Record<CourseId, Review[]> = COURSE_IDS.reduce(
  (acc, courseId) => {
    const count = randomInt(3, 6);
    acc[courseId] = Array.from({ length: count }, () => ({
      id: nextId('review'),
      userName: `${pick(firstNames)} ${pick(lastNames)}`,
      avatarUrl: avatarImage(nextId('reviewer')),
      rating: pick([5, 5, 5, 4, 4, 3]),
      comment: pick(reviewComments),
      createdAt: isoDaysFromNow(-randomInt(2, 240)),
    }));
    return acc;
  },
  {} as Record<CourseId, Review[]>,
);

export const allReviews: Review[] = Object.values(reviewsByCourse).flat();
