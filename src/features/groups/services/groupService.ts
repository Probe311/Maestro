import { Group, GroupMember, Rehearsal, Concert, SheetMusic } from '../../../shared/types';
import { StorageService } from '../../../shared/services/storageService';
import { StudentService } from '../../students/services/studentService';
import { TeacherService } from '../../teachers/services/teacherService';
import { RoomService } from '../../rooms/services/roomService';

export class GroupService {
  private static readonly STORAGE_KEY = 'groups';

  /**
   * Récupère tous les groupes
   */
  static getAll(): Group[] {
    const groups = StorageService.get<Group[]>(this.STORAGE_KEY) || [];
    return groups.map(g => this.enrichGroup(g));
  }

  /**
   * Récupère un groupe par ID
   */
  static getById(id: string): Group | null {
    const groups = this.getAll();
    const group = groups.find((g) => g.id === id);
    return group ? this.enrichGroup(group) : null;
  }

  /**
   * Crée un nouveau groupe
   */
  static create(groupData: Omit<Group, 'id' | 'createdAt' | 'updatedAt' | 'members' | 'rehearsals' | 'concerts' | 'sheetMusic' | 'conductor' | 'room'>): Group {
    const groups = this.getAll();
    const conductor = TeacherService.getById(groupData.conductorId);
    
    if (!conductor) {
      throw new Error('Chef d\'orchestre introuvable');
    }

    const newGroup: Group = {
      ...groupData,
      id: Math.random().toString(36).substring(2, 15),
      members: [],
      rehearsals: [],
      concerts: [],
      sheetMusic: [],
      conductor,
      room: groupData.roomId ? RoomService.getById(groupData.roomId) || undefined : undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    groups.push(newGroup);
    StorageService.set(this.STORAGE_KEY, groups);
    return this.enrichGroup(newGroup);
  }

  /**
   * Met à jour un groupe
   */
  static update(id: string, updates: Partial<Group>): Group | null {
    const groups = this.getAll();
    const index = groups.findIndex((g) => g.id === id);
    
    if (index === -1) return null;

    const updatedGroup: Group = {
      ...groups[index],
      ...updates,
      id,
      updatedAt: new Date(),
    };

    groups[index] = updatedGroup;
    StorageService.set(this.STORAGE_KEY, groups);
    return this.enrichGroup(updatedGroup);
  }

  /**
   * Supprime un groupe
   */
  static delete(id: string): boolean {
    const groups = this.getAll();
    const filtered = groups.filter((g) => g.id !== id);
    
    if (filtered.length === groups.length) return false;
    
    StorageService.set(this.STORAGE_KEY, filtered);
    return true;
  }

  /**
   * Recherche des groupes
   */
  static search(query: string): Group[] {
    const groups = this.getAll();
    const lowerQuery = query.toLowerCase();
    
    return groups.filter((g) =>
      g.name.toLowerCase().includes(lowerQuery) ||
      g.description?.toLowerCase().includes(lowerQuery) ||
      g.type.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Filtre les groupes
   */
  static filter(filters: {
    type?: string;
    isActive?: boolean;
    conductorId?: string;
  }): Group[] {
    let groups = this.getAll();

    if (filters.type) {
      groups = groups.filter((g) => g.type === filters.type);
    }

    if (filters.isActive !== undefined) {
      groups = groups.filter((g) => g.isActive === filters.isActive);
    }

    if (filters.conductorId) {
      groups = groups.filter((g) => g.conductorId === filters.conductorId);
    }

    return groups;
  }

  /**
   * Ajoute un membre à un groupe
   */
  static addMember(groupId: string, memberData: Omit<GroupMember, 'id' | 'groupId' | 'student'>): GroupMember {
    const group = this.getById(groupId);
    if (!group) {
      throw new Error('Groupe introuvable');
    }

    const student = StudentService.getById(memberData.studentId);
    if (!student) {
      throw new Error('Élève introuvable');
    }

    const newMember: GroupMember = {
      ...memberData,
      id: Math.random().toString(36).substring(2, 15),
      groupId,
      student,
      joinDate: new Date(),
    };

    group.members.push(newMember);
    this.update(groupId, { members: group.members });
    
    return newMember;
  }

  /**
   * Retire un membre d'un groupe
   */
  static removeMember(groupId: string, memberId: string): boolean {
    const group = this.getById(groupId);
    if (!group) return false;

    const member = group.members.find(m => m.id === memberId);
    if (!member) return false;

    member.leaveDate = new Date();
    this.update(groupId, { members: group.members });
    
    return true;
  }

  /**
   * Enrichit un groupe avec les données complètes
   */
  private static enrichGroup(group: Group): Group {
    return {
      ...group,
      conductor: TeacherService.getById(group.conductorId) || group.conductor,
      members: group.members.map(m => ({
        ...m,
        student: StudentService.getById(m.studentId) || m.student,
      })),
      room: group.roomId ? RoomService.getById(group.roomId) || undefined : undefined,
    };
  }
}

