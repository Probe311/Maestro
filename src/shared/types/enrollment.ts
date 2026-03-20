import { BaseEntity } from './common';
import { EnrollmentStatus, PaymentType, PaymentStatus, PaymentMethod } from '../constants/status';
import { Student } from './student';

export interface Enrollment extends BaseEntity {
  studentId: string;
  student: Student;
  academicYear: string; // Ex: "2024-2025"
  enrollmentDate: Date;
  status: EnrollmentStatus;
  courses: string[]; // IDs des cours
  paymentPlan: PaymentPlan;
  documents: string[]; // IDs des documents
  notes?: string;
  renewalDate?: Date;
}

export interface PaymentPlan {
  type: PaymentType;
  amount: number;
  installments: PaymentInstallment[];
  totalPaid: number;
  remainingAmount: number;
}

export interface PaymentInstallment {
  id: string;
  amount: number;
  dueDate: Date;
  paidDate?: Date;
  status: PaymentStatus;
  method?: PaymentMethod;
}

