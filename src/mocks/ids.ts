/**
 * Stable, hand-picked IDs shared across mock files. Keeping them here (instead of
 * deriving them from generated objects) avoids circular imports between
 * users.ts, courses.ts, lessons.ts, etc.
 */
export const COURSE_IDS = [
  'course_rn_mastery',
  'course_uiux_bootcamp',
  'course_python_ds',
  'course_system_design',
  'course_js_ts_foundations',
  'course_aws_cloud',
  'course_product_mgmt',
  'course_applied_ml',
] as const;

export type CourseId = (typeof COURSE_IDS)[number];

export function lessonIdsForCourse(courseId: CourseId, count: number): string[] {
  return Array.from({ length: count }, (_, i) => `lesson_${courseId}_${i + 1}`);
}

export function moduleIdsForCourse(courseId: CourseId, count: number): string[] {
  return Array.from({ length: count }, (_, i) => `module_${courseId}_${i + 1}`);
}

export const STUDENT_IDS = ['user_you', 'user_2', 'user_3', 'user_4', 'user_5'] as const;
export const ADMIN_ID = 'user_admin';
