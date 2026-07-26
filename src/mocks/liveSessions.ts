import type { LiveSession, LiveSessionStatus } from '../types/models';
import { coverImage, isoHoursFromNow, nextId, randomInt } from './generators';
import { courses } from './courses';
import { getInstructor } from './instructors';

type SessionSeed = { title: string; description: string; courseIndex: number | null; hoursFromNow: number; status: LiveSessionStatus };

const seeds: SessionSeed[] = [
  {
    title: 'Live Q&A: Debugging React Native Performance',
    description: 'Bring your janky screens — we\'ll profile and fix them live.',
    courseIndex: 0,
    hoursFromNow: 0.5,
    status: 'live',
  },
  {
    title: 'Design Critique: Portfolio Case Studies',
    description: 'Submit your case study for a live critique from Naomi.',
    courseIndex: 1,
    hoursFromNow: 5,
    status: 'upcoming',
  },
  {
    title: 'Workshop: Building Your First ML Pipeline',
    description: 'Follow along as we build an end-to-end pipeline from scratch.',
    courseIndex: 2,
    hoursFromNow: 27,
    status: 'upcoming',
  },
  {
    title: 'Mock Interview: System Design Live',
    description: 'Watch a full mock system design interview, then ask anything.',
    courseIndex: 3,
    hoursFromNow: 50,
    status: 'upcoming',
  },
  {
    title: 'TypeScript Office Hours',
    description: 'Open office hours — bring your trickiest type errors.',
    courseIndex: 4,
    hoursFromNow: 74,
    status: 'upcoming',
  },
  {
    title: 'AWS Cost Optimization Deep Dive',
    description: 'A live teardown of a real (anonymized) AWS bill.',
    courseIndex: 5,
    hoursFromNow: 96,
    status: 'upcoming',
  },
  {
    title: 'Kickoff: Cohort 12 Welcome Session',
    description: 'Meet your cohort and get oriented for the weeks ahead.',
    courseIndex: null,
    hoursFromNow: -20,
    status: 'ended',
  },
  {
    title: 'Panel: Breaking Into Product Management',
    description: 'A panel with 3 PMs on how they broke into the field.',
    courseIndex: 6,
    hoursFromNow: -48,
    status: 'ended',
  },
  {
    title: 'Live Build: Deploying a Model to Production',
    description: 'We deploy a trained model behind a real API, end to end.',
    courseIndex: 7,
    hoursFromNow: -96,
    status: 'ended',
  },
  {
    title: 'Career Fireside: From Bootcamp to Staff Engineer',
    description: 'A candid conversation on 8 years of career growth.',
    courseIndex: null,
    hoursFromNow: -140,
    status: 'ended',
  },
];

export const liveSessions: LiveSession[] = seeds.map(seed => {
  const course = seed.courseIndex !== null ? courses[seed.courseIndex] : null;
  const instructor = course ? course.instructor : getInstructor('inst_6');
  const id = nextId('live');

  return {
    id,
    courseId: course?.id ?? null,
    title: seed.title,
    description: seed.description,
    instructor,
    scheduledAt: isoHoursFromNow(seed.hoursFromNow),
    durationMinutes: [45, 60, 60, 75, 90][randomInt(0, 4)],
    status: seed.status,
    coverImageUrl: coverImage(`${id}-live`, 700, 420),
    participantsCount: seed.status === 'ended' ? randomInt(80, 600) : randomInt(20, 340),
    maxParticipants: 500,
  };
});

export function getLiveSession(id: string): LiveSession | undefined {
  return liveSessions.find(s => s.id === id);
}

export function getUpcomingOrLive(): LiveSession[] {
  return liveSessions
    .filter(s => s.status !== 'ended')
    .sort((a, b) => (a.scheduledAt < b.scheduledAt ? -1 : 1));
}
