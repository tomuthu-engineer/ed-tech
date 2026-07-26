export const firstNames = [
  'Aarav', 'Priya', 'Rohan', 'Ananya', 'Vikram', 'Sanya', 'Kabir', 'Meera',
  'Arjun', 'Diya', 'Ishaan', 'Neha', 'Karan', 'Tara', 'Aditya', 'Riya',
  'Nikhil', 'Sara', 'Dev', 'Fatima', 'Liam', 'Emma', 'Noah', 'Olivia',
  'Ethan', 'Ava', 'Mason', 'Zara', 'Lucas', 'Maya',
];

export const lastNames = [
  'Sharma', 'Verma', 'Iyer', 'Kapoor', 'Nair', 'Gupta', 'Reddy', 'Khan',
  'Menon', 'Chatterjee', 'Bose', 'Malhotra', 'Rao', 'Joshi', 'Pillai',
  'Fernandes', 'Chen', 'Park', 'Johnson', 'Smith', 'Garcia', 'Müller',
];

export const headlines = [
  'Frontend Developer @ Nimbus', 'CS Student @ IIT', 'Product Designer', 'Data Analyst @ Finlytics',
  'Backend Engineer', 'UX Researcher', 'Full-Stack Developer', 'ML Engineer @ Vantage',
  'Freelance Developer', 'Career Switcher → Tech', 'CS Undergrad', 'Mobile Engineer @ Loopwork',
  'Growth PM', 'QA Engineer', 'DevOps Engineer @ Skyline',
];

export const courseCategories = [
  'Web Development', 'Data Science', 'UI/UX Design', 'Mobile Development', 'Cloud & DevOps',
  'Product Management', 'Artificial Intelligence', 'Career Skills',
];

export const courseTags = [
  'React', 'TypeScript', 'Figma', 'Python', 'SQL', 'AWS', 'Docker', 'Node.js',
  'Machine Learning', 'System Design', 'Career Growth', 'Public Speaking', 'REST APIs', 'UI Animation',
];

export const postTemplates = [
  'Just finished the {topic} module — the explanation on {detail} finally made it click for me. 🙌',
  'Quick tip for anyone stuck on {topic}: break it down into {detail} first, then build up. Saved me hours.',
  'Day {n} of my learning streak! Today I tackled {topic} and feeling good about {detail}.',
  'Does anyone have good resources on {topic}? Specifically looking to understand {detail} better.',
  'Shipped my first project using {topic} today. {detail} was trickier than expected but so worth it.',
  'Live class on {topic} was 🔥 today. The Q&A on {detail} alone was worth attending.',
  'Reviewing my notes on {topic} before the assessment — anyone else prepping for {detail}?',
  'Milestone unlocked: completed the {topic} track! Onto {detail} next.',
];

export const postTopics = [
  'React Hooks', 'system design', 'SQL joins', 'Figma auto-layout', 'Python decorators',
  'REST API design', 'async/await', 'CSS Grid', 'neural networks', 'user research',
];

export const postDetails = [
  'state management', 'component composition', 'query optimization', 'component variants',
  'error handling', 'pagination', 'edge cases', 'responsive breakpoints', 'model evaluation', 'interview prep',
];

export const commentTemplates = [
  'This is exactly what I needed, thank you!',
  'Great breakdown, following for more.',
  'I had the same doubt — glad someone asked.',
  'Bookmarking this for later 📌',
  'Could you share the resource you used?',
  'Congrats on the milestone! 🎉',
  'This helped me debug the same issue yesterday.',
  'Solid explanation, way clearer than the docs.',
  'Same here, day {n} and going strong 💪',
  'Following the same track, let’s keep each other accountable.',
];

export const notificationTemplates: Record<
  'course' | 'live' | 'community' | 'system',
  { title: string; body: string; icon: string }[]
> = {
  course: [
    { title: 'New lesson available', body: '"{course}" just added a new lesson to Module {n}.', icon: 'learning' },
    { title: 'Continue where you left off', body: 'You’re {pct}% through "{course}" — pick it back up?', icon: 'playCircle' },
    { title: 'Course completed 🎉', body: 'You finished "{course}". Your certificate is ready.', icon: 'certificate' },
  ],
  live: [
    { title: 'Live class starting soon', body: '"{course}" live session starts in 30 minutes.', icon: 'live' },
    { title: 'Live class reminder', body: 'Don’t miss "{course}" tomorrow at the scheduled time.', icon: 'calendar' },
    { title: 'Recording available', body: 'Missed the live session? The recording for "{course}" is up.', icon: 'video' },
  ],
  community: [
    { title: 'New reply', body: '{name} replied to your comment.', icon: 'message' },
    { title: 'New like', body: '{name} liked your post.', icon: 'heart' },
    { title: '{name} started following you', body: 'Check out their activity in the community.', icon: 'people' },
  ],
  system: [
    { title: 'Welcome to the app 👋', body: 'Explore courses tailored to your goals.', icon: 'sparkles' },
    { title: 'Streak at risk', body: 'Complete a lesson today to keep your {n}-day streak alive.', icon: 'flame' },
    { title: 'App updated', body: 'We polished the video player and fixed a few bugs.', icon: 'info' },
  ],
};
