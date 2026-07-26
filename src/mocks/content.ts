import { buildCourseContent } from './curriculum';
import { COURSE_IDS } from './ids';

/** Single source of truth for generated modules/lessons — computed once per course id. */
const contentByCourse = new Map(COURSE_IDS.map(id => [id, buildCourseContent(id)] as const));

export function getCourseContent(courseId: (typeof COURSE_IDS)[number]) {
  const content = contentByCourse.get(courseId);
  if (!content) throw new Error(`Unknown course: ${courseId}`);
  return content;
}

export const allModules = COURSE_IDS.flatMap(id => getCourseContent(id).modules);
export const allLessons = COURSE_IDS.flatMap(id => getCourseContent(id).lessons);
