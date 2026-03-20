import { BaseEntity } from './common';
import { Student } from './student';
import { Teacher } from './teacher';
import { Lesson } from './lesson';
import { Room } from './room';

export enum GroupType {
  ORCHESTRA = 'orchestra',
  CHOIR = 'choir',
  ENSEMBLE = 'ensemble',
  BAND = 'band',
  QUARTET = 'quartet',
  OTHER = 'other',
}

export enum MemberRole {
  CONDUCTOR = 'conductor',
  CONCERTMASTER = 'concertmaster',
  MEMBER = 'member',
  SOLOIST = 'soloist',
  SUBSTITUTE = 'substitute',
}

export interface Group extends BaseEntity {
  name: string;
  type: GroupType;
  description?: string;
  conductorId: string;
  conductor: Teacher;
  members: GroupMember[];
  rehearsals: Rehearsal[];
  concerts: Concert[];
  sheetMusic: SheetMusic[];
  roomId?: string;
  room?: Room;
  maxMembers?: number;
  minMembers?: number;
  isActive: boolean;
  startDate: Date;
  endDate?: Date;
}

export interface GroupMember {
  id: string;
  groupId: string;
  studentId: string;
  student: Student;
  role: MemberRole;
  instrumentId?: string;
  joinDate: Date;
  leaveDate?: Date;
  notes?: string;
}

export interface Rehearsal extends BaseEntity {
  groupId: string;
  group: Group;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  roomId?: string;
  room?: Room;
  conductorId: string;
  conductor: Teacher;
  attendance: AttendanceRecord[];
  sheetMusic?: string[]; // IDs des partitions
  notes?: string;
}

export interface AttendanceRecord {
  id: string;
  rehearsalId: string;
  studentId: string;
  student: Student;
  isPresent: boolean;
  arrivalTime?: Date;
  notes?: string;
}

export interface Concert extends BaseEntity {
  groupId: string;
  group: Group;
  title: string;
  description?: string;
  date: Date;
  startTime: Date;
  endTime?: Date;
  venue: string;
  roomId?: string;
  room?: Room;
  conductorId: string;
  conductor: Teacher;
  program: ConcertProgram[];
  participants: string[]; // IDs des membres participants
  isPublic: boolean;
  ticketPrice?: number;
  notes?: string;
}

export interface ConcertProgram {
  id: string;
  order: number;
  title: string;
  composer?: string;
  duration?: number;
  performers?: string[]; // IDs des solistes
  notes?: string;
}

export interface SheetMusic extends BaseEntity {
  groupId: string;
  group: Group;
  title: string;
  composer?: string;
  arranger?: string;
  instrumentParts: InstrumentPart[];
  totalCopies: number;
  availableCopies: number;
  location?: string;
  notes?: string;
}

export interface InstrumentPart {
  id: string;
  instrumentId: string;
  instrumentName: string;
  copies: number;
  availableCopies: number;
}

