import { Rehearsal, AttendanceRecord } from '../../../shared/types';
import { StorageService } from '../../../shared/services/storageService';
import { GroupService } from './groupService';
import { StudentService } from '../../students/services/studentService';
import { RoomService } from '../../rooms/services/roomService';
import { TeacherService } from '../../teachers/services/teacherService';

export class RehearsalService {
  private static readonly STORAGE_KEY = 'rehearsals';

  /**
   * Récupère toutes les répétitions
   */
  static getAll(): Rehearsal[] {
    const rehearsals = StorageService.get<Rehearsal[]>(this.STORAGE_KEY) || [];
    return rehearsals.map(r => this.enrichRehearsal(r));
  }

  /**
   * Récupère une répétition par ID
   */
  static getById(id: string): Rehearsal | null {
    const rehearsals = this.getAll();
    const rehearsal = rehearsals.find((r) => r.id === id);
    return rehearsal ? this.enrichRehearsal(rehearsal) : null;
  }

  /**
   * Récupère les répétitions d'un groupe
   */
  static getByGroupId(groupId: string): Rehearsal[] {
    const rehearsals = this.getAll();
    return rehearsals.filter((r) => r.groupId === groupId).map(r => this.enrichRehearsal(r));
  }

  /**
   * Crée une nouvelle répétition
   */
  static create(rehearsalData: Omit<Rehearsal, 'id' | 'createdAt' | 'updatedAt' | 'group' | 'conductor' | 'room' | 'attendance'>): Rehearsal {
    const rehearsals = this.getAll();
    const group = GroupService.getById(rehearsalData.groupId);
    const conductor = TeacherService.getById(rehearsalData.conductorId);
    
    if (!group) {
      throw new Error('Groupe introuvable');
    }
    
    if (!conductor) {
      throw new Error('Chef d\'orchestre introuvable');
    }

    const newRehearsal: Rehearsal = {
      ...rehearsalData,
      id: Math.random().toString(36).substring(2, 15),
      group,
      conductor,
      room: rehearsalData.roomId ? RoomService.getById(rehearsalData.roomId) || undefined : undefined,
      attendance: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    rehearsals.push(newRehearsal);
    StorageService.set(this.STORAGE_KEY, rehearsals);
    return this.enrichRehearsal(newRehearsal);
  }

  /**
   * Met à jour une répétition
   */
  static update(id: string, updates: Partial<Rehearsal>): Rehearsal | null {
    const rehearsals = this.getAll();
    const index = rehearsals.findIndex((r) => r.id === id);
    
    if (index === -1) return null;

    const updatedRehearsal: Rehearsal = {
      ...rehearsals[index],
      ...updates,
      id,
      updatedAt: new Date(),
    };

    rehearsals[index] = updatedRehearsal;
    StorageService.set(this.STORAGE_KEY, rehearsals);
    return this.enrichRehearsal(updatedRehearsal);
  }

  /**
   * Supprime une répétition
   */
  static delete(id: string): boolean {
    const rehearsals = this.getAll();
    const filtered = rehearsals.filter((r) => r.id !== id);
    
    if (filtered.length === rehearsals.length) return false;
    
    StorageService.set(this.STORAGE_KEY, filtered);
    return true;
  }

  /**
   * Enregistre la présence d'un élève
   */
  static recordAttendance(rehearsalId: string, attendanceData: Omit<AttendanceRecord, 'id' | 'rehearsalId' | 'student'>): AttendanceRecord {
    const rehearsal = this.getById(rehearsalId);
    if (!rehearsal) {
      throw new Error('Répétition introuvable');
    }

    const student = StudentService.getById(attendanceData.studentId);
    if (!student) {
      throw new Error('Élève introuvable');
    }

    const existingIndex = rehearsal.attendance.findIndex(a => a.studentId === attendanceData.studentId);
    
    const newAttendance: AttendanceRecord = {
      ...attendanceData,
      id: Math.random().toString(36).substring(2, 15),
      rehearsalId,
      student,
    };

    if (existingIndex >= 0) {
      rehearsal.attendance[existingIndex] = newAttendance;
    } else {
      rehearsal.attendance.push(newAttendance);
    }

    this.update(rehearsalId, { attendance: rehearsal.attendance });
    
    return newAttendance;
  }

  /**
   * Enrichit une répétition avec les données complètes
   */
  private static enrichRehearsal(rehearsal: Rehearsal): Rehearsal {
    return {
      ...rehearsal,
      group: GroupService.getById(rehearsal.groupId) || rehearsal.group,
      conductor: TeacherService.getById(rehearsal.conductorId) || rehearsal.conductor,
      room: rehearsal.roomId ? RoomService.getById(rehearsal.roomId) || undefined : undefined,
      attendance: rehearsal.attendance.map(a => ({
        ...a,
        student: StudentService.getById(a.studentId) || a.student,
      })),
    };
  }
}

