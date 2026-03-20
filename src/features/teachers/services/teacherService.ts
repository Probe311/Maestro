import { Teacher } from '../../../shared/types';
import { StorageService } from '../../../shared/services/storageService';

export class TeacherService {
  private static readonly STORAGE_KEY = 'teachers';

  /**
   * Récupère tous les professeurs dans l'ordre hiérarchique
   * Ordre : Direction -> Administration -> Professeurs (par numéro)
   */
  static getAll(): Teacher[] {
    const teachers = StorageService.get<Teacher[]>(this.STORAGE_KEY) || [];
    
    // Définir l'ordre hiérarchique des teacherId
    const orderMap: Record<string, number> = {
      'DIR001': 1,   // Direction
      'ADM001': 2,   // Administration - Scolarité
      'ADM002': 3,   // Administration - Technique
      'ADM003': 4,   // Administration - Action culturelle
      'T001': 5,     // Cordes - Violon
      'T002': 6,
      'T003': 7,     // Alto
      'T004': 8,     // Violoncelle
      'T005': 9,     // Contrebasse
      'T006': 10,    // Bois - Hautbois
      'T007': 11,    // Flûte traversière
      'T008': 12,    // Clarinette
      'T009': 13,    // Saxophone
      'T010': 14,    // Voix - Chant lyrique
      'T011': 15,    // Cuivres - Trompette
      'T012': 16,    // Cor
      'T013': 17,    // Trombone
      'T014': 18,    // Tuba
      'T015': 19,    // Musique ancienne - Clavecin
      'T016': 20,    // Flûte à bec
      'T017': 21,    // Musique traditionnelle - Cornemuse
      'T018': 22,    // Polyphonique - Piano
      'T019': 23,
      'T020': 24,
      'T021': 25,
      'T022': 26,    // Guitare classique
      'T023': 27,
      'T024': 28,    // Percussions
      'T025': 29,    // Harpe
      'T026': 30,    // Orgue
      'T027': 31,    // Musiques Actuelles - Batterie
      'T028': 32,    // Guitare électrique
      'T029': 33,
      'T030': 34,    // Guitare basse
      'T031': 35,    // Chant moderne
      'T032': 36,    // Formation musicale
      'T033': 37,
      'T034': 38,
      'T035': 39,
      'T036': 40,    // Arrangeur - Compositeur
    };

    // Trier les professeurs selon l'ordre défini
    return [...teachers].sort((a, b) => {
      const orderA = orderMap[a.teacherId || ''] ?? 999;
      const orderB = orderMap[b.teacherId || ''] ?? 999;
      return orderA - orderB;
    });
  }

  /**
   * Récupère un professeur par ID
   */
  static getById(id: string): Teacher | null {
    const teachers = this.getAll();
    return teachers.find((t) => t.id === id) || null;
  }

  /**
   * Récupère un professeur par teacherId
   */
  static getByTeacherId(teacherId: string): Teacher | null {
    const teachers = this.getAll();
    return teachers.find((t) => t.teacherId === teacherId) || null;
  }

  /**
   * Crée un nouveau professeur
   */
  static create(teacher: Omit<Teacher, 'id' | 'createdAt' | 'updatedAt' | 'teacherId'>): Teacher {
    const teachers = this.getAll();
    
    // Générer un teacherId unique
    const lastTeacher = teachers[teachers.length - 1];
    const lastNumber = lastTeacher?.teacherId 
      ? parseInt(lastTeacher.teacherId.replace('T', '')) || 0 
      : 0;
    const teacherId = `T${String(lastNumber + 1).padStart(3, '0')}`;

    const newTeacher: Teacher = {
      ...teacher,
      id: Math.random().toString(36).substring(2, 15),
      teacherId,
      createdAt: new Date(),
      updatedAt: new Date(),
      responsibilities: [],
      courses: [],
      absences: [],
    };
    
    teachers.push(newTeacher);
    StorageService.set(this.STORAGE_KEY, teachers);
    return newTeacher;
  }

  /**
   * Met à jour un professeur
   */
  static update(id: string, updates: Partial<Teacher>): Teacher | null {
    const teachers = this.getAll();
    const index = teachers.findIndex((t) => t.id === id);
    
    if (index === -1) return null;

    teachers[index] = {
      ...teachers[index],
      ...updates,
      id, // Garder l'ID original
      teacherId: teachers[index].teacherId, // Garder le teacherId
      updatedAt: new Date(),
    };
    
    StorageService.set(this.STORAGE_KEY, teachers);
    return teachers[index];
  }

  /**
   * Supprime un professeur
   */
  static delete(id: string): boolean {
    const teachers = this.getAll();
    const filtered = teachers.filter((t) => t.id !== id);
    
    if (filtered.length === teachers.length) return false;
    
    StorageService.set(this.STORAGE_KEY, filtered);
    return true;
  }

  /**
   * Recherche des professeurs
   */
  static search(query: string): Teacher[] {
    const teachers = this.getAll();
    const lowerQuery = query.toLowerCase();
    
    return teachers.filter(
      (teacher) =>
        teacher.firstName?.toLowerCase().includes(lowerQuery) ||
        teacher.lastName?.toLowerCase().includes(lowerQuery) ||
        teacher.email?.toLowerCase().includes(lowerQuery) ||
        teacher.teacherId?.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Filtre par type de contrat
   */
  static filterByContractType(contractType: string): Teacher[] {
    const teachers = this.getAll();
    return teachers.filter((t) => t.contractType === contractType);
  }

  /**
   * Filtre par instrument
   */
  static filterByInstrument(instrumentId: string): Teacher[] {
    const teachers = this.getAll();
    return teachers.filter((t) => t.instruments && t.instruments.includes(instrumentId));
  }
}

