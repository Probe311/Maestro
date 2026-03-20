import { BaseEntity } from './common';
import { Room } from './room';
import { Teacher } from './teacher';

export enum ReservationStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

export const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  [ReservationStatus.PENDING]: 'En attente',
  [ReservationStatus.CONFIRMED]: 'Confirmée',
  [ReservationStatus.CANCELLED]: 'Annulée',
  [ReservationStatus.COMPLETED]: 'Terminée',
};

export interface Reservation extends BaseEntity {
  roomId: string;
  room?: Room;
  courseId?: string;
  lessonId?: string;
  title: string;
  startTime: string;
  endTime: string;
  date: Date;
  teacherId?: string;
  teacher?: Teacher;
  status: ReservationStatus;
  notes?: string;
}

