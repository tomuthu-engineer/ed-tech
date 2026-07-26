import type { Module } from '../types/models';
import { allModules } from './content';

export const modules: Module[] = allModules;

export function getModulesForCourse(courseId: string): Module[] {
  return modules.filter(m => m.courseId === courseId).sort((a, b) => a.order - b.order);
}
