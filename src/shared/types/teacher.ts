import { User } from './user';
import { Course } from './course';
import { Absence } from './absence';

export enum ContractType {
  PERMANENT = 'permanent',
  TEMPORARY = 'temporary',
  PART_TIME = 'part_time',
  VOLUNTEER = 'volunteer',
}

export interface Teacher extends User {
  teacherId: string;
  hireDate: Date;
  contractType: ContractType;
  hourlyRate?: number;
  instruments: string[];
  responsibilities: Responsibility[];
  courses: Course[];
  workingHours: WorkingHours;
  absences: Absence[];
}

export interface WorkingHours {
  weeklyHours: number;
  schedule: WeeklySchedule;
}

export interface WeeklySchedule {
  [dayOfWeek: number]: {
    startTime: string;
    endTime: string;
  };
}

export interface Responsibility {
  id: string;
  title: string;
  description: string;
  startDate: Date;
  endDate?: Date;
}

