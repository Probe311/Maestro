import { BaseEntity } from './common';

export interface FamilyMember extends BaseEntity {
  title: 'Monsieur' | 'Madame' | 'Mademoiselle';
  lastName: string;
  firstName: string;
  dateOfBirth: Date;
  placeOfBirth: string;
  departmentOfBirth: string;
  address: {
    street: string;
    building?: string;
    postalCode: string;
    city: string;
  };
  homePhone?: string;
  mobile: string;
  workPhone?: string;
  email: string;
  familySituation: string;
  socioProfessionalCode: string;
  profession?: string;
  otherParentToNotify: 'Oui' | 'Non';
  rate: string;
  paymentMethod: string;
  qfTier: string;
  numberOfInstallments: string;
  numberOfMinorChildrenAtCRC: number;
  additionalPhones?: string[];
}

export interface StudentIdentity extends BaseEntity {
  studentId: string;
  title: 'Monsieur' | 'Madame' | 'Mademoiselle';
  lastName: string;
  firstName: string;
  dateOfBirth: Date;
  placeOfBirth: string;
  departmentOfBirth: string;
  familySituation: string;
  emergencyContact: string;
  emergencyPhone: string;
  school: string;
  instrumentLoanRequest?: string;
  studentHeight?: string;
  useLegalGuardianContact: boolean;
  address: {
    street: string;
    building?: string;
    postalCode: string;
    city: string;
  };
  homePhone?: string;
  mobile: string;
  workPhone?: string;
  email: string;
  imageRight: 'Oui' | 'Non';
  exitAuthorization: 'Oui' | 'Non';
  schoolLevel?: string;
}

export interface StudentCourse {
  id: string;
  courseName: string;
  teacher: string;
  cycle: string;
  room: string;
  day: string;
  time: string;
  duration: string;
}

export interface StudentHistory {
  year: string;
  department: string;
  class: string;
  cycle?: string;
  teacher: string;
}

export interface RepertoireItem {
  id: string;
  repertoire: string;
  date: Date;
  pieces: string;
  duration: string;
  comment?: string;
}

export interface PortalDocument extends BaseEntity {
  documentName: string;
  fileName: string;
  uploadDate: Date;
  uploadTime: string;
  size: number; // en Mo
  status: 'Validé' | 'A fournir' | 'En attente';
  fileUrl?: string;
}

export interface BillingEntry {
  id: string;
  date: Date;
  paymentMethod: string;
  operationNumber?: string;
  description: string;
  debit: number;
  credit: number;
}

export interface BillingSummary {
  totalBilled: number;
  totalPaid: number;
  balance: number;
}

