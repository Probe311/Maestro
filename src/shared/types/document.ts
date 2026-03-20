import { BaseEntity } from './common';
import { UserRole } from '../constants/roles';

export enum DocumentType {
  CONTRACT = 'contract',
  PARTITION = 'partition',
  ADMINISTRATIVE = 'administrative',
  PEDAGOGICAL = 'pedagogical',
  CERTIFICATE = 'certificate',
  OTHER = 'other',
}

export enum DocumentCategory {
  STUDENT = 'student',
  TEACHER = 'teacher',
  COURSE = 'course',
  GENERAL = 'general',
}

export enum DocumentPermission {
  READ = 'read',
  WRITE = 'write',
  DELETE = 'delete',
}

export interface Document extends BaseEntity {
  title: string;
  type: DocumentType;
  category: DocumentCategory;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadedBy: string; // User ID
  uploadedAt: Date;
  description?: string;
  tags: string[];
  accessRights: DocumentAccess[];
  isArchived: boolean;
  archivedAt?: Date;
}

export interface DocumentAccess {
  id: string;
  documentId: string;
  userId?: string;
  role?: UserRole;
  permission: DocumentPermission;
}

