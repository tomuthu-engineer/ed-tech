import type { Course, CourseResource } from '../types/models';
import { coverImage, isoDaysFromNow, randomInt } from './generators';
import { getInstructor } from './instructors';
import { getCourseContent } from './content';
import { reviewsByCourse } from './reviews';
import { COURSE_IDS } from './ids';

type CourseMeta = Omit<
  Course,
  | 'moduleIds'
  | 'lessonsCount'
  | 'reviewIds'
  | 'rating'
  | 'ratingCount'
  | 'studentsCount'
  | 'liveSessionIds'
  | 'createdAt'
  | 'updatedAt'
>;

function resources(...items: Array<[string, CourseResource['type'], string?]>): CourseResource[] {
  return items.map(([title, type, sizeLabel], i) => ({ id: `res_${i}_${title.slice(0, 6)}`, title, type, sizeLabel }));
}

const courseMeta: CourseMeta[] = [
  {
    id: COURSE_IDS[0],
    title: 'React Native Mastery: Build Production Mobile Apps',
    subtitle: 'From fundamentals to app-store-ready, with the New Architecture.',
    category: 'Mobile Development',
    level: 'Advanced',
    coverImageUrl: coverImage('course-rn-mastery'),
    instructor: getInstructor('inst_1'),
    priceLabel: 'Free',
    durationHours: 22,
    description:
      'Go from React fundamentals to shipping a production React Native app. You\'ll build real screens, wire up navigation and state management, and learn the performance and native-module skills that separate hobby apps from production apps used by millions.',
    whatYouWillLearn: [
      'Structure a scalable React Native codebase',
      'Build fluid animations with Reanimated & Gesture Handler',
      'Manage server and client state the right way',
      'Ship signed builds to the App Store and Play Store',
    ],
    tags: ['React', 'TypeScript', 'Mobile'],
    resources: resources(['Starter Repo', 'code'], ['Architecture Cheatsheet', 'pdf', '2.1 MB'], ['Slide Deck', 'slides']),
    isFeatured: true,
    isTrending: true,
  },
  {
    id: COURSE_IDS[1],
    title: 'The Complete UI/UX Design Bootcamp',
    subtitle: 'Design systems, prototyping, and portfolio-ready case studies.',
    category: 'UI/UX Design',
    level: 'Beginner',
    coverImageUrl: coverImage('course-uiux-bootcamp'),
    instructor: getInstructor('inst_2'),
    priceLabel: 'Free',
    durationHours: 16,
    description:
      'Learn design the way top product teams practice it. You\'ll build a full design system in Figma, prototype real interactions, and package your work into case studies that get you hired.',
    whatYouWillLearn: [
      'Apply core visual design principles with confidence',
      'Build and maintain a token-based design system',
      'Prototype realistic, animated interactions',
      'Present a portfolio case study that stands out',
    ],
    tags: ['Figma', 'Design Systems', 'UI Animation'],
    resources: resources(['Figma Starter File', 'link'], ['Design Checklist', 'pdf', '640 KB']),
    isFeatured: true,
    isTrending: false,
  },
  {
    id: COURSE_IDS[2],
    title: 'Python for Data Science & Machine Learning',
    subtitle: 'NumPy, Pandas, visualization, and your first ML models.',
    category: 'Data Science',
    level: 'Intermediate',
    coverImageUrl: coverImage('course-python-ds'),
    instructor: getInstructor('inst_3'),
    priceLabel: 'Free',
    durationHours: 19,
    description:
      'A hands-on path through the modern data science stack. Clean real datasets, visualize insights, and train your first machine learning models — all in Python.',
    whatYouWillLearn: [
      'Manipulate data confidently with Pandas',
      'Create publication-quality visualizations',
      'Understand core statistics for data work',
      'Train and evaluate your first ML models',
    ],
    tags: ['Python', 'Machine Learning', 'SQL'],
    resources: resources(['Datasets Bundle', 'code'], ['Notebook Templates', 'code']),
    isFeatured: false,
    isTrending: true,
  },
  {
    id: COURSE_IDS[3],
    title: 'System Design Interview Masterclass',
    subtitle: 'Think like a principal engineer under interview pressure.',
    category: 'Career Skills',
    level: 'Advanced',
    coverImageUrl: coverImage('course-system-design'),
    instructor: getInstructor('inst_4'),
    priceLabel: 'Free',
    durationHours: 14,
    description:
      'Master the frameworks top engineers use to break down ambiguous system design problems — then apply them across real interview-style case studies with guided walkthroughs.',
    whatYouWillLearn: [
      'Structure any system design interview with confidence',
      'Reason about scale, storage, and consistency trade-offs',
      'Apply distributed systems patterns to real problems',
      'Walk through 3 full mock interviews',
    ],
    tags: ['System Design', 'Career Growth'],
    resources: resources(['Framework Cheatsheet', 'pdf', '1.4 MB'], ['Mock Interview Recordings', 'link']),
    isFeatured: false,
    isTrending: true,
  },
  {
    id: COURSE_IDS[4],
    title: 'Modern JavaScript & TypeScript Foundations',
    subtitle: 'The fundamentals every frontend developer needs in 2026.',
    category: 'Web Development',
    level: 'Beginner',
    coverImageUrl: coverImage('course-js-ts-foundations'),
    instructor: getInstructor('inst_1'),
    priceLabel: 'Free',
    durationHours: 11,
    description:
      'Build a rock-solid foundation in JavaScript and TypeScript — the two languages every modern web and mobile app is built on.',
    whatYouWillLearn: [
      'Master closures, scope, and async JavaScript',
      'Write type-safe code with TypeScript',
      'Use generics and advanced types confidently',
      'Set up a scalable project from scratch',
    ],
    tags: ['TypeScript', 'REST APIs'],
    resources: resources(['Exercise Pack', 'code'], ['TS Cheatsheet', 'pdf', '480 KB']),
    isFeatured: false,
    isTrending: false,
  },
  {
    id: COURSE_IDS[5],
    title: 'Cloud Engineering with AWS: Zero to Deployed',
    subtitle: 'Provision, secure, and deploy real infrastructure on AWS.',
    category: 'Cloud & DevOps',
    level: 'Intermediate',
    coverImageUrl: coverImage('course-aws-cloud'),
    instructor: getInstructor('inst_5'),
    priceLabel: 'Free',
    durationHours: 17,
    description:
      'Learn AWS the way working cloud engineers do — by provisioning real infrastructure, securing it properly, and deploying a full CI/CD pipeline.',
    whatYouWillLearn: [
      'Navigate core AWS services with confidence',
      'Design secure, well-architected VPCs',
      'Ship a real CI/CD pipeline to ECS',
      'Monitor cost and performance in production',
    ],
    tags: ['AWS', 'Docker', 'System Design'],
    resources: resources(['Terraform Templates', 'code'], ['Architecture Diagrams', 'slides']),
    isFeatured: true,
    isTrending: false,
  },
  {
    id: COURSE_IDS[6],
    title: 'Product Management Fundamentals',
    subtitle: 'Strategy, discovery, and shipping products people want.',
    category: 'Product Management',
    level: 'Beginner',
    coverImageUrl: coverImage('course-product-mgmt'),
    instructor: getInstructor('inst_6'),
    priceLabel: 'Free',
    durationHours: 9,
    description:
      'A practical introduction to product management — from talking to users to shipping and measuring a launch.',
    whatYouWillLearn: [
      'Run user interviews that surface real insight',
      'Prioritize a roadmap with confidence',
      'Partner effectively with engineering and design',
      'Define and track metrics that matter',
    ],
    tags: ['Career Growth', 'Public Speaking'],
    resources: resources(['Interview Script Templates', 'pdf', '310 KB']),
    isFeatured: false,
    isTrending: false,
  },
  {
    id: COURSE_IDS[7],
    title: 'Applied Machine Learning with Python',
    subtitle: 'From classic ML to deep learning and deployment.',
    category: 'Artificial Intelligence',
    level: 'Advanced',
    coverImageUrl: coverImage('course-applied-ml'),
    instructor: getInstructor('inst_3'),
    priceLabel: 'Free',
    durationHours: 15,
    description:
      'Go beyond the theory. Train classic and deep learning models, then package and deploy them behind a real API endpoint.',
    whatYouWillLearn: [
      'Engineer features that actually move model performance',
      'Train and tune classic ML and deep learning models',
      'Build neural networks with PyTorch',
      'Deploy and monitor a model in production',
    ],
    tags: ['Machine Learning', 'Python'],
    resources: resources(['Pretrained Model Weights', 'link'], ['Deployment Template', 'code']),
    isFeatured: true,
    isTrending: true,
  },
];

export const courses: Course[] = courseMeta.map(meta => {
  const { modules } = getCourseContent(meta.id as (typeof COURSE_IDS)[number]);
  const courseReviews = reviewsByCourse[meta.id as (typeof COURSE_IDS)[number]];
  const ratingSum = courseReviews.reduce((sum, r) => sum + r.rating, 0);

  return {
    ...meta,
    moduleIds: modules.map(m => m.id),
    lessonsCount: modules.reduce((sum, m) => sum + m.lessonIds.length, 0),
    reviewIds: courseReviews.map(r => r.id),
    rating: Math.round((ratingSum / courseReviews.length) * 10) / 10,
    ratingCount: courseReviews.length + randomInt(80, 900),
    studentsCount: randomInt(1200, 52000),
    liveSessionIds: [],
    createdAt: isoDaysFromNow(-randomInt(60, 400)),
    updatedAt: isoDaysFromNow(-randomInt(1, 45)),
  };
});

export function getCourse(id: string): Course | undefined {
  return courses.find(c => c.id === id);
}
