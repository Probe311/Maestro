import { BaseEntity } from './common';
import { CourseStatus, Level, AttendanceStatus } from '../constants/status';
import { Instrument } from './instrument';
import { Teacher } from './teacher';
import { Room } from './room';
import { Student } from './student';
import { Lesson } from './lesson';

export enum CourseType {
  INDIVIDUAL = 'individual',
  GROUP = 'group',
  WORKSHOP = 'workshop',
  REHEARSAL = 'rehearsal',
  MASTERCLASS = 'masterclass',
}

export enum RecurrenceType {
  ONCE = 'once',
  WEEKLY = 'weekly',
  BIWEEKLY = 'biweekly',
  MONTHLY = 'monthly',
}

export interface Course extends BaseEntity {
  title: string;
  type: CourseType;
  instrumentId: string;
  instrument: Instrument;
  teacherId: string;
  teacher: Teacher;
  roomId?: string;
  room?: Room;
  level: Level;
  maxStudents: number;
  currentStudents: number;
  students: CourseStudent[];
  lessons: Lesson[];
  schedule: CourseSchedule;
  startDate: Date;
  endDate: Date;
  status: CourseStatus;
  description?: string;
  price?: number;
}

export interface CourseStudent {
  id: string;
  courseId: string;
  studentId: string;
  student: Student;
  enrollmentDate: Date;
  status: CourseStudentStatus;
  attendance: Attendance[];
  notes?: string;
}

export interface CourseSchedule {
  dayOfWeek: number; // 0-6 (dimanche-samedi)
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  recurrence: RecurrenceType;
}

export enum CourseStudentStatus {
  ACTIVE = 'active',
  PENDING = 'pending',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export interface Attendance {
  id: string;
  lessonId: string;
  studentId: string;
  status: AttendanceStatus;
  date: Date;
}

