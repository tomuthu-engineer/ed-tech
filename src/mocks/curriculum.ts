import type { Lesson, LessonType, Module } from '../types/models';
import { coverImage, randomInt, pick } from './generators';
import { lessonIdsForCourse, moduleIdsForCourse, type CourseId } from './ids';

type ModuleOutline = { title: string; lessons: string[]; quizAt?: number };

const sampleVideos = [
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
];

export const curricula: Record<CourseId, ModuleOutline[]> = {
  course_rn_mastery: [
    {
      title: 'Getting Started with React Native',
      lessons: [
        'Why React Native in 2026',
        'Setting Up Your Development Environment',
        'Understanding the New Architecture',
        'Your First Screen',
        'Module Recap & Quiz',
      ],
    },
    {
      title: 'Core Components & Styling',
      lessons: ['Layout with Flexbox', 'Styling Systems & Theming', 'Building Reusable Components', 'Handling Lists Efficiently'],
    },
    {
      title: 'Navigation & State Management',
      lessons: ['React Navigation Deep Dive', 'Global State with Zustand', 'Server State with TanStack Query', 'Persisting App State'],
    },
    { title: 'Native Modules & Performance', lessons: ['Bridging Native Code', 'Reanimated & Gesture Handling', 'Profiling & Performance'] },
    { title: 'Shipping to Production', lessons: ['Testing Your App', 'Release Builds & CI/CD', 'Publishing to App Stores'] },
  ],
  course_uiux_bootcamp: [
    { title: 'Design Fundamentals', lessons: ['Principles of Visual Design', 'Color Theory for Product Design', 'Typography that Works'] },
    { title: 'Figma Essentials', lessons: ['Figma Workspace Tour', 'Auto Layout Mastery', 'Components & Variants'] },
    { title: 'Design Systems', lessons: ['Building a Token System', 'Component Libraries at Scale', 'Documentation & Handoff'] },
    { title: 'Prototyping & Motion', lessons: ['Interactive Prototypes', 'Micro-interactions', 'Motion Design Principles'] },
    { title: 'Portfolio & Case Studies', lessons: ['Structuring a Case Study', 'Presenting Your Work', 'Building Your Portfolio Site'] },
  ],
  course_python_ds: [
    { title: 'Python Foundations', lessons: ['Python Syntax Refresher', 'Data Structures Deep Dive', 'Writing Clean Functions'] },
    { title: 'NumPy & Pandas', lessons: ['Arrays with NumPy', 'DataFrames with Pandas', 'Cleaning Messy Data'] },
    { title: 'Data Visualization', lessons: ['Plotting with Matplotlib', 'Storytelling with Seaborn', 'Building Dashboards'] },
    { title: 'Statistics for Data Science', lessons: ['Descriptive Statistics', 'Probability Foundations', 'Hypothesis Testing'] },
    { title: 'Intro to Machine Learning', lessons: ['What is Machine Learning', 'Your First Model with scikit-learn', 'Evaluating Model Performance'] },
    { title: 'Capstone Project', lessons: ['Defining the Problem', 'Building the Pipeline', 'Presenting Your Findings'] },
  ],
  course_system_design: [
    { title: 'System Design Fundamentals', lessons: ['Thinking in Systems', 'Client-Server Basics', 'Load Balancing Explained', 'Caching Strategies'] },
    { title: 'Scalability & Data Storage', lessons: ['SQL vs NoSQL', 'Database Sharding', 'Replication & Consistency', 'Indexing Deep Dive'] },
    { title: 'Distributed Systems Patterns', lessons: ['Message Queues', 'CAP Theorem in Practice', 'Rate Limiting at Scale'] },
    { title: 'Mock Interviews & Case Studies', lessons: ['Design a URL Shortener', 'Design a Chat System', 'Design a News Feed'] },
  ],
  course_js_ts_foundations: [
    { title: 'JavaScript Essentials', lessons: ['Variables, Scope & Closures', 'Functions & Higher-Order Functions', 'Objects & Prototypes'] },
    { title: 'Asynchronous JavaScript', lessons: ['Callbacks to Promises', 'Async/Await in Depth', 'Error Handling Patterns'] },
    { title: 'TypeScript Fundamentals', lessons: ['Why TypeScript', 'Types, Interfaces & Generics', 'Type Narrowing'] },
    { title: 'Advanced Types & Patterns', lessons: ['Utility Types', 'Discriminated Unions', 'Typing React Components'] },
    { title: 'Tooling & Best Practices', lessons: ['ESLint & Prettier Setup', 'Project Structure that Scales'] },
  ],
  course_aws_cloud: [
    { title: 'Cloud & AWS Fundamentals', lessons: ['Cloud Computing Concepts', 'AWS Account & IAM Setup', 'Regions, AZs & Global Infra', 'The AWS CLI'] },
    { title: 'Compute & Storage', lessons: ['EC2 Fundamentals', 'S3 for Object Storage', 'Serverless with Lambda'] },
    { title: 'Networking & Security', lessons: ['VPC Fundamentals', 'Security Groups & NACLs', 'Secrets & Access Management'] },
    { title: 'CI/CD & Deployment', lessons: ['CodePipeline Overview', 'Containerizing with ECS', 'Blue/Green Deployments'] },
    { title: 'Cost Optimization & Monitoring', lessons: ['CloudWatch Essentials', 'Cost Explorer & Budgets', 'Auto Scaling Strategies'] },
  ],
  course_product_mgmt: [
    { title: 'PM Foundations', lessons: ['What Product Managers Actually Do', 'Product Strategy Basics', 'Stakeholder Management'] },
    { title: 'Discovery & Research', lessons: ['User Interviews that Work', 'Synthesizing Research', 'Validating Problems'] },
    { title: 'Roadmapping & Prioritization', lessons: ['Prioritization Frameworks', 'Writing a Roadmap', 'Working with Engineering'] },
    { title: 'Launch & Growth', lessons: ['Planning a Launch', 'Metrics that Matter', 'Post-Launch Iteration'] },
  ],
  course_applied_ml: [
    { title: 'ML Foundations', lessons: ['The ML Workflow', 'Feature Engineering', 'Train/Test Splits Done Right'] },
    { title: 'Supervised Learning', lessons: ['Regression Models', 'Classification Models', 'Tree-Based Models'] },
    { title: 'Deep Learning Basics', lessons: ['Neural Networks from Scratch', 'Training with PyTorch', 'Convolutional Networks'] },
    { title: 'Deploying ML Models', lessons: ['Packaging a Model', 'Serving Predictions via API', 'Monitoring Models in Production'] },
  ],
};

export function buildCourseContent(courseId: CourseId) {
  const outline = curricula[courseId];
  const lessonCount = outline.reduce((sum, m) => sum + m.lessons.length, 0);
  const moduleIds = moduleIdsForCourse(courseId, outline.length);
  const lessonIds = lessonIdsForCourse(courseId, lessonCount);

  const modules: Module[] = [];
  const lessons: Lesson[] = [];
  let lessonCursor = 0;

  outline.forEach((moduleOutline, moduleIndex) => {
    const thisModuleLessonIds: string[] = [];

    moduleOutline.lessons.forEach((title, i) => {
      const id = lessonIds[lessonCursor];
      const isQuiz = /quiz/i.test(title);
      const isCapstoneReading = /capstone|case stud|present/i.test(title) && i === moduleOutline.lessons.length - 1;
      const type: LessonType = isQuiz ? 'quiz' : isCapstoneReading ? 'reading' : 'video';

      lessons.push({
        id,
        courseId,
        moduleId: moduleIds[moduleIndex],
        title,
        order: lessonCursor + 1,
        type,
        durationSeconds: type === 'quiz' ? randomInt(300, 600) : randomInt(4 * 60, 22 * 60),
        thumbnailUrl: coverImage(`${id}-thumb`, 480, 270),
        videoUrl: pick(sampleVideos),
        isPreview: lessonCursor === 0,
        description: `${title} — part of "${moduleOutline.title}".`,
      });

      thisModuleLessonIds.push(id);
      lessonCursor += 1;
    });

    modules.push({
      id: moduleIds[moduleIndex],
      courseId,
      title: moduleOutline.title,
      order: moduleIndex + 1,
      lessonIds: thisModuleLessonIds,
    });
  });

  return { modules, lessons };
}
