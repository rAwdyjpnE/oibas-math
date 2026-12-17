import type { CourseModule, ExamTicket } from '../types/course';
import { mod1Matrices } from './modules/mod1_matrices';
import { mod2Slau } from './modules/mod2_slau';
import { mod3Spaces } from './modules/mod3_spaces';
import { mod4Geom } from './modules/mod4_geom';
import { mod5Sets } from './modules/mod5_sets';
import { mod6Limits } from './modules/mod6_limits';
import { mod7Derivatives } from './modules/mod7_derivatives';
import { mod8Integrals } from './modules/mod8_integrals';
import { tickets1to13 } from './tickets/tickets_1_13';
import { tickets14to25 } from './tickets/tickets_14_25';
import { cheatSheetSections } from './cheatsheet';

export const courseModules: CourseModule[] = [
  mod1Matrices,
  mod2Slau,
  mod3Spaces,
  mod4Geom,
  mod5Sets,
  mod6Limits,
  mod7Derivatives,
  mod8Integrals,
];

export const examTickets: ExamTicket[] = [
  ...tickets1to13,
  ...tickets14to25,
].sort((a, b) => a.number - b.number);

export { cheatSheetSections };

export const totalLessonsCount = courseModules.reduce((acc, m) => acc + m.lessons.length, 0);
export const totalExercisesCount = courseModules.reduce((acc, m) => acc + m.exercises.length, 0);
export const totalTicketsCount = examTickets.length;
