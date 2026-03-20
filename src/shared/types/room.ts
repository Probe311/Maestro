import { BaseEntity } from './common';

export enum RoomType {
  CLASSROOM = 'classroom',
  REHEARSAL = 'rehearsal',
  CONCERT = 'concert',
  PRACTICE = 'practice',
  STORAGE = 'storage',
}

export enum Establishment {
  CHATEAU_MANDAVIT = 'chateau_mandavit',
  LE_CASTEL = 'le_castel',
  ANCIENNE_BIBLIOTHEQUE = 'ancienne_bibliotheque',
}

export interface Room extends BaseEntity {
  name: string;
  number: string;
  establishment: Establishment;
  capacity: number;
  type: RoomType;
  equipment: string[];
  isAvailable: boolean;
  notes?: string;
}

