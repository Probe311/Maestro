import { BaseEntity } from './common';
import { User } from './user';

export enum MessageStatus {
  DRAFT = 'draft',
  SENT = 'sent',
  READ = 'read',
  ARCHIVED = 'archived',
}

export enum MessageType {
  INTERNAL = 'internal',
  EMAIL = 'email',
  SMS = 'sms',
  NOTIFICATION = 'notification',
}

export interface Message extends BaseEntity {
  senderId: string;
  sender: User;
  recipientIds: string[]; // IDs des destinataires
  recipients: User[];
  subject: string;
  content: string;
  type: MessageType;
  status: MessageStatus;
  readAt?: Date;
  sentAt?: Date;
  attachments?: string[]; // IDs des documents
  isImportant: boolean;
  targetAudience?: 'all' | 'students' | 'parents' | 'teachers' | 'specific';
  groupId?: string; // Pour messages groupés
}

export interface MessageTemplate extends BaseEntity {
  name: string;
  subject: string;
  content: string;
  type: MessageType;
  targetAudience: 'all' | 'students' | 'parents' | 'teachers' | 'specific';
  variables?: string[]; // Variables disponibles (ex: {{studentName}}, {{courseName}})
}

