import { User } from './user';
import { StudentStatus, Level } from '../constants/status';
import { Instrument } from './instrument';
import { Enrollment } from './enrollment';
import { Payment } from './payment';
import { Course } from './course';

export interface Student extends User {
  studentId: string;
  dateOfBirth: Date;
  parentId?: string;
  enrollmentDate: Date;
  status: StudentStatus;
  currentLevel: Level;
  curriculum?: Curriculum;
  notes?: string;
  instruments: StudentInstrument[];
  enrollments: Enrollment[];
  payments: Payment[];
  courses: Course[];
}

export interface StudentInstrument {
  id: string;
  studentId: string;
  instrumentId: string;
  instrument: Instrument;
  assignedDate: Date;
  returnDate?: Date;
  condition: string;
  notes?: string;
}

export interface Curriculum {
  id: string;
  name: string;
  level: Level;
  instrumentId: string;
  instrument: Instrument;
  description?: string;
  objectives: string[];
  duration: number;
  courses: string[];
  prerequisites?: string[];
}

