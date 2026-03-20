import { BaseEntity } from './common';
import { Student } from './student';
import { Teacher } from './teacher';
import { Course } from './course';

export enum EvaluationType {
  EXAM = 'exam',
  CONTINUOUS = 'continuous',
  PRACTICAL = 'practical',
  THEORETICAL = 'theoretical',
  PERFORMANCE = 'performance',
}

export enum GradeLevel {
  EXCELLENT = 'excellent', // 16-20
  VERY_GOOD = 'very_good', // 14-15.9
  GOOD = 'good', // 12-13.9
  SATISFACTORY = 'satisfactory', // 10-11.9
  INSUFFICIENT = 'insufficient', // < 10
}

export interface Evaluation extends BaseEntity {
  studentId: string;
  student: Student;
  courseId: string;
  course: Course;
  teacherId: string;
  teacher: Teacher;
  type: EvaluationType;
  examSessionId?: string;
  examSession?: ExamSession;
  date: Date;
  grade: number; // 0-20
  gradeLevel: GradeLevel;
  comment?: string;
  skills: SkillEvaluation[];
  isFinal: boolean;
  coefficient?: number;
}

export interface SkillEvaluation {
  id: string;
  skillName: string;
  grade: number; // 0-20
  comment?: string;
}

export interface ExamSession extends BaseEntity {
  name: string;
  description?: string;
  academicYear: string;
  startDate: Date;
  endDate: Date;
  registrationDeadline: Date;
  evaluations: Evaluation[];
  juries: Jury[];
  courses: string[]; // IDs des cours concernés
  roomId?: string;
  room?: Room;
  isActive: boolean;
  resultsPublished: boolean;
  notes?: string;
}

export interface Jury {
  id: string;
  examSessionId: string;
  teacherId: string;
  teacher: Teacher;
  role: JuryRole;
  isPresident: boolean;
}

export enum JuryRole {
  PRESIDENT = 'president',
  MEMBER = 'member',
  OBSERVER = 'observer',
}

export interface ReportCard extends BaseEntity {
  studentId: string;
  student: Student;
  academicYear: string;
  semester: number; // 1 ou 2
  evaluations: Evaluation[];
  averageGrade: number;
  overallComment?: string;
  teacherComments: TeacherComment[];
  generatedAt: Date;
  generatedBy: string;
}

export interface TeacherComment {
  teacherId: string;
  teacher: Teacher;
  courseId: string;
  course: Course;
  comment: string;
  date: Date;
}

// Import Room type
import { Room } from './room';

