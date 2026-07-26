export type UserRole = 'student' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  role: UserRole;
  headline: string;
  bio: string;
  joinedAt: string;
  location: string;
  streakDays: number;
  longestStreakDays: number;
  xp: number;
  level: number;
  followersCount: number;
  followingCount: number;
  enrolledCourseIds: string[];
  completedCourseIds: string[];
  bookmarkedCourseIds: string[];
  downloadedLessonIds: string[];
  certificateIds: string[];
}

export interface Instructor {
  id: string;
  name: string;
  avatarUrl: string;
  title: string;
  rating: number;
  studentsCount: number;
  coursesCount: number;
  bio: string;
}

export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface Review {
  id: string;
  userName: string;
  avatarUrl: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface CourseResource {
  id: string;
  title: string;
  type: 'pdf' | 'link' | 'code' | 'slides';
  sizeLabel?: string;
}

export interface Module {
  id: string;
  courseId: string;
  title: string;
  order: number;
  lessonIds: string[];
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  level: CourseLevel;
  coverImageUrl: string;
  instructor: Instructor;
  rating: number;
  ratingCount: number;
  studentsCount: number;
  priceLabel: string;
  originalPriceLabel?: string;
  durationHours: number;
  lessonsCount: number;
  moduleIds: string[];
  description: string;
  whatYouWillLearn: string[];
  tags: string[];
  liveSessionIds: string[];
  resources: CourseResource[];
  reviewIds: string[];
  isFeatured: boolean;
  isTrending: boolean;
  createdAt: string;
  updatedAt: string;
}

export type LessonType = 'video' | 'quiz' | 'reading';

export interface Lesson {
  id: string;
  courseId: string;
  moduleId: string;
  title: string;
  order: number;
  type: LessonType;
  durationSeconds: number;
  thumbnailUrl: string;
  videoUrl: string;
  isPreview: boolean;
  description: string;
}

export interface Enrollment {
  userId: string;
  courseId: string;
  progress: number; // 0..1
  lastLessonId: string | null;
  completedLessonIds: string[];
  enrolledAt: string;
  completedAt: string | null;
}

export type LiveSessionStatus = 'upcoming' | 'live' | 'ended';

export interface LiveSession {
  id: string;
  courseId: string | null;
  title: string;
  description: string;
  instructor: Instructor;
  scheduledAt: string;
  durationMinutes: number;
  status: LiveSessionStatus;
  coverImageUrl: string;
  participantsCount: number;
  maxParticipants: number;
}

export type PostType = 'text' | 'image' | 'carousel' | 'video';

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatarUrl: string;
  authorHeadline: string;
  courseId: string | null;
  communityName: string;
  type: PostType;
  text: string;
  images: string[];
  videoThumbnailUrl: string | null;
  likesCount: number;
  commentsCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
  isFollowingAuthor: boolean;
  isTrending: boolean;
  tags: string[];
  createdAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  parentId: string | null;
  authorId: string;
  authorName: string;
  authorAvatarUrl: string;
  text: string;
  likesCount: number;
  isLiked: boolean;
  createdAt: string;
}

export type NotificationCategory = 'course' | 'live' | 'community' | 'system';

export interface AppNotification {
  id: string;
  userId: string;
  category: NotificationCategory;
  title: string;
  body: string;
  iconName: string;
  isRead: boolean;
  isArchived: boolean;
  createdAt: string;
  relatedId: string | null;
}

export interface Certificate {
  id: string;
  userId: string;
  courseId: string;
  courseTitle: string;
  instructorName: string;
  issuedAt: string;
  credentialId: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  iconName: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
}

export type AppLanguage = 'en' | 'hi' | 'es' | 'fr';

export interface AccountSettings {
  language: AppLanguage;
  notificationsEnabled: {
    course: boolean;
    live: boolean;
    community: boolean;
    system: boolean;
  };
  privacy: {
    publicProfile: boolean;
    showLearningActivity: boolean;
  };
}
