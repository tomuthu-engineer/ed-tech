import type { Certificate } from '../types/models';
import { getCourse } from './courses';
import { STUDENT_IDS } from './ids';

export const certificates: Certificate[] = [
  {
    id: 'cert_1',
    userId: STUDENT_IDS[0],
    courseId: 'course_js_ts_foundations',
    courseTitle: getCourse('course_js_ts_foundations')!.title,
    instructorName: getCourse('course_js_ts_foundations')!.instructor.name,
    issuedAt: '2026-05-18T10:00:00.000Z',
    credentialId: 'EDT-2026-8841-JS',
  },
  {
    id: 'cert_2',
    userId: STUDENT_IDS[2],
    courseId: 'course_uiux_bootcamp',
    courseTitle: getCourse('course_uiux_bootcamp')!.title,
    instructorName: getCourse('course_uiux_bootcamp')!.instructor.name,
    issuedAt: '2026-03-02T10:00:00.000Z',
    credentialId: 'EDT-2026-3327-UX',
  },
];

export function getCertificatesForUser(userId: string): Certificate[] {
  return certificates.filter(c => c.userId === userId);
}
