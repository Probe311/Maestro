import { BaseEntity } from './common';
import { LessonStatus, AttendanceStatus } from '../constants/status';
import { Course } from './course';
import { Teacher } from './teacher';
import { Room } from './room';
import { Student } from './student';

export enum LessonType {
  REGULAR = 'regular',
  MAKEUP = 'makeup',
  REPLACEMENT = 'replacement',
}

export interface Lesson extends BaseEntity {
  courseId: string;
  course: Course;
  title: string;
  date: Date;
  startTime: string;
  endTime: string;
  roomId?: string;
  room?: Room;
  teacherId: string;
  teacher: Teacher;
  students: LessonStudent[];
  status: LessonStatus;
  type: LessonType;
  notes?: string;
  content?: string;
  homework?: string;
}

export interface LessonStudent {
  id: string;
  lessonId: string;
  studentId: string;
  student: Student;
  attendance: AttendanceStatus;
  grade?: number;
  notes?: string;
}

