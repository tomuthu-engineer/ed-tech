import type { Achievement, User } from '../types/models';

export const achievementDefinitions: Achievement[] = [
  { id: 'ach_first_lesson', title: 'First Step', description: 'Completed your first lesson', iconName: 'sparkles', tier: 'bronze' },
  { id: 'ach_week_streak', title: 'Week Warrior', description: '7-day learning streak', iconName: 'flame', tier: 'bronze' },
  { id: 'ach_month_streak', title: 'Unstoppable', description: '30-day learning streak', iconName: 'flame', tier: 'gold' },
  { id: 'ach_first_course', title: 'Finisher', description: 'Completed your first course', iconName: 'award', tier: 'silver' },
  { id: 'ach_three_courses', title: 'Collector', description: 'Completed 3 courses', iconName: 'trophy', tier: 'gold' },
  { id: 'ach_community', title: 'Community Voice', description: 'Posted in the community', iconName: 'message', tier: 'bronze' },
  { id: 'ach_popular_post', title: 'Rising Star', description: 'A post reached 100+ likes', iconName: 'trending', tier: 'silver' },
  { id: 'ach_live_attendee', title: 'Front Row', description: 'Attended a live class', iconName: 'live', tier: 'bronze' },
  { id: 'ach_level_10', title: 'Level 10', description: 'Reached level 10', iconName: 'badgeCheck', tier: 'silver' },
  { id: 'ach_early_bird', title: 'Early Adopter', description: 'Among the first learners on the platform', iconName: 'gift', tier: 'platinum' },
];

export function getEarnedAchievements(user: User): Achievement[] {
  const earned: Achievement[] = [];
  const has = (id: string) => achievementDefinitions.find(a => a.id === id)!;

  if (user.xp > 0) earned.push(has('ach_first_lesson'));
  if (user.longestStreakDays >= 7) earned.push(has('ach_week_streak'));
  if (user.longestStreakDays >= 30) earned.push(has('ach_month_streak'));
  if (user.completedCourseIds.length >= 1) earned.push(has('ach_first_course'));
  if (user.completedCourseIds.length >= 3) earned.push(has('ach_three_courses'));
  if (user.followersCount > 0) earned.push(has('ach_community'));
  if (user.followersCount >= 200) earned.push(has('ach_popular_post'));
  if (user.level >= 10) earned.push(has('ach_level_10'));

  return earned;
}
