import { BaseEntity } from './common';

export enum AbsenceType {
  SICK = 'sick',
  VACATION = 'vacation',
  PERSONAL = 'personal',
  PROFESSIONAL = 'professional',
  OTHER = 'other',
}

export enum AbsenceStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

export interface Absence extends BaseEntity {
  userId: string; // Teacher ou Student ID
  type: AbsenceType;
  startDate: Date;
  endDate: Date;
  reason: string;
  status: AbsenceStatus;
  replacementId?: string;
  lessons: string[]; // IDs des leçons affectées
  approvedBy?: string; // User ID
  approvedAt?: Date;
}

