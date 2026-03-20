import { BaseEntity } from './common';
import { PaymentStatus, PaymentMethod } from '../constants/status';
import { Student } from './student';

export interface Payment extends BaseEntity {
  studentId: string;
  student: Student;
  enrollmentId?: string;
  amount: number;
  date: Date;
  method: PaymentMethod;
  status: PaymentStatus;
  reference?: string;
  notes?: string;
  receipt?: string;
}

