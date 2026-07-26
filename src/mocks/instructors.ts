import type { Instructor } from '../types/models';
import { avatarImage } from './generators';

export const instructors: Instructor[] = [
  {
    id: 'inst_1',
    name: 'Arjun Mehta',
    avatarUrl: avatarImage('instructor-arjun-mehta'),
    title: 'Staff Engineer, ex-Meta',
    rating: 4.9,
    studentsCount: 48210,
    coursesCount: 4,
    bio: 'Staff-level mobile engineer who has shipped React Native apps to 50M+ users. Loves teaching architecture and performance.',
  },
  {
    id: 'inst_2',
    name: 'Naomi Reyes',
    avatarUrl: avatarImage('instructor-naomi-reyes'),
    title: 'Lead Product Designer, ex-Google',
    rating: 4.8,
    studentsCount: 36590,
    coursesCount: 3,
    bio: 'Design lead who has shaped products used across billions of devices. Focused on systems thinking and craft.',
  },
  {
    id: 'inst_3',
    name: 'Dr. Sameer Kulkarni',
    avatarUrl: avatarImage('instructor-sameer-kulkarni'),
    title: 'ML Research Scientist',
    rating: 4.9,
    studentsCount: 29140,
    coursesCount: 2,
    bio: 'PhD in Machine Learning, now building applied ML curricula that connect research to real products.',
  },
  {
    id: 'inst_4',
    name: 'Priya Nambiar',
    avatarUrl: avatarImage('instructor-priya-nambiar'),
    title: 'Principal Engineer, Distributed Systems',
    rating: 4.9,
    studentsCount: 41870,
    coursesCount: 2,
    bio: 'Interviews and mentors engineers at top tech companies. Known for making system design intuitive.',
  },
  {
    id: 'inst_5',
    name: 'Marcus Chen',
    avatarUrl: avatarImage('instructor-marcus-chen'),
    title: 'Senior Cloud Architect, AWS Certified',
    rating: 4.7,
    studentsCount: 22380,
    coursesCount: 2,
    bio: 'Cloud architect helping teams ship reliable, cost-efficient infrastructure on AWS.',
  },
  {
    id: 'inst_6',
    name: 'Isha Kapoor',
    avatarUrl: avatarImage('instructor-isha-kapoor'),
    title: 'Group Product Manager',
    rating: 4.8,
    studentsCount: 18760,
    coursesCount: 1,
    bio: 'Group PM who has launched consumer products from 0 to 1 and scaled them to millions of users.',
  },
];

export function getInstructor(id: string): Instructor {
  const found = instructors.find(i => i.id === id);
  if (!found) throw new Error(`Unknown instructor: ${id}`);
  return found;
}
