import { BaseEntity } from './common';
import { Level } from '../constants/status';

export enum InstrumentCategory {
  STRINGS = 'strings',
  WOODWIND = 'woodwind',
  BRASS = 'brass',
  PERCUSSION = 'percussion',
  KEYBOARD = 'keyboard',
  MODERN = 'modern',
}

export enum DifficultyLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
  EXPERT = 'expert',
}

export interface Instrument extends BaseEntity {
  name: string;
  category: InstrumentCategory;
  subcategory?: string;
  icon: string; // Nom de l'icône Font Awesome
  description?: string;
  difficulty: DifficultyLevel;
  typicalAgeRange?: {
    min: number;
    max: number;
  };
  availableCount: number;
  totalCount: number;
  location?: string;
  maintenanceNotes?: string;
}

