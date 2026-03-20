import { BaseEntity } from './common';

export interface Announcement extends BaseEntity {
  title: string;
  content: string;
  priority: 'low' | 'medium' | 'high';
  startDate: Date;
  endDate?: Date;
  targetAudience: 'all' | 'students' | 'parents' | 'teachers';
  isActive: boolean;
}

