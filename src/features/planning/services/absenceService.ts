import { Absence, AbsenceStatus, Lesson } from '../../../shared/types';
import { StorageService } from '../../../shared/services/storageService';
import { LessonService } from './lessonService';
import { Teacher } from '../../../shared/types';

export class AbsenceService {
  private static readonly STORAGE_KEY = 'absences';

  /**
   * Normalise les dates string en objets Date
   */
  private static normalizeAbsences(absences: Absence[]): Absence[] {
    return absences.map((absence) => ({
      ...absence,
      startDate: absence.startDate instanceof Date ? absence.startDate : new Date(absence.startDate),
      endDate: absence.endDate instanceof Date ? absence.endDate : new Date(absence.endDate),
      createdAt: absence.createdAt instanceof Date ? absence.createdAt : new Date(absence.createdAt),
      updatedAt: absence.updatedAt instanceof Date ? absence.updatedAt : new Date(absence.updatedAt),
      approvedAt: absence.approvedAt ? (absence.approvedAt instanceof Date ? absence.approvedAt : new Date(absence.approvedAt)) : undefined,
    }));
  }

  /**
   * Récupère toutes les absences
   */
  static getAll(): Absence[] {
    const absences = StorageService.get<Absence[]>(this.STORAGE_KEY) || [];
    return this.normalizeAbsences(absences);
  }

  /**
   * Récupère une absence par ID
   */
  static getById(id: string): Absence | null {
    const absences = this.getAll();
    return absences.find((a) => a.id === id) || null;
  }

  /**
   * Récupère les absences d'un utilisateur (professeur ou élève)
   */
  static getByUserId(userId: string): Absence[] {
    const absences = this.getAll();
    return absences.filter((a) => a.userId === userId);
  }

  /**
   * Récupère les absences par statut
   */
  static getByStatus(status: AbsenceStatus): Absence[] {
    const absences = this.getAll();
    return absences.filter((a) => a.status === status);
  }

  /**
   * Récupère les absences pour une période
   */
  static getByDateRange(startDate: Date, endDate: Date): Absence[] {
    const absences = this.getAll();
    return absences.filter((absence) => {
      const absenceStart = new Date(absence.startDate);
      const absenceEnd = new Date(absence.endDate);
      // Vérifie si l'absence chevauche la période
      return (absenceStart <= endDate && absenceEnd >= startDate);
    });
  }

  /**
   * Détecte automatiquement les leçons affectées par une absence
   */
  static detectAffectedLessons(userId: string, startDate: Date, endDate: Date): string[] {
    const lessons = LessonService.getAll();
    const affectedLessonIds: string[] = [];

    lessons.forEach((lesson) => {
      const lessonDate = new Date(lesson.date);
      
      // Vérifie si la leçon est dans la période d'absence
      if (lessonDate >= startDate && lessonDate <= endDate) {
        // Vérifie si c'est une absence de professeur
        if (lesson.teacherId === userId) {
          affectedLessonIds.push(lesson.id);
        }
        // Vérifie si c'est une absence d'élève
        else if (lesson.students && lesson.students.some((s) => s.studentId === userId)) {
          affectedLessonIds.push(lesson.id);
        }
      }
    });

    return affectedLessonIds;
  }

  /**
   * Valide les dates d'une absence
   */
  static validateDates(startDate: Date, endDate: Date): { valid: boolean; error?: string } {
    if (startDate > endDate) {
      return { valid: false, error: 'La date de début doit être antérieure à la date de fin' };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);

    // On permet les absences passées (pour historique) mais on peut ajouter une validation si nécessaire
    return { valid: true };
  }

  /**
   * Crée une nouvelle absence
   */
  static create(absence: Omit<Absence, 'id' | 'createdAt' | 'updatedAt' | 'lessons'> & { 
    lessons?: string[] 
  }): Absence {
    // Validation des dates
    const validation = this.validateDates(absence.startDate, absence.endDate);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    // Détection automatique des leçons affectées si non fournies
    let affectedLessons = absence.lessons || [];
    if (affectedLessons.length === 0) {
      affectedLessons = this.detectAffectedLessons(
        absence.userId,
        absence.startDate,
        absence.endDate
      );
    }

    const rawAbsences = StorageService.get<Absence[]>(this.STORAGE_KEY) || [];
    const newAbsence: Absence = {
      ...absence,
      lessons: affectedLessons,
      id: Math.random().toString(36).substring(2, 15),
      createdAt: new Date(),
      updatedAt: new Date(),
      status: absence.status || AbsenceStatus.PENDING,
    };

    rawAbsences.push(newAbsence);
    StorageService.set(this.STORAGE_KEY, rawAbsences);
    
    return this.getById(newAbsence.id)!;
  }

  /**
   * Met à jour une absence
   */
  static update(id: string, updates: Partial<Absence>): Absence | null {
    const rawAbsences = StorageService.get<Absence[]>(this.STORAGE_KEY) || [];
    const index = rawAbsences.findIndex((a) => a.id === id);
    
    if (index === -1) return null;

    const updatedAbsence = { ...rawAbsences[index], ...updates };
    
    // Re-détecter les leçons affectées si les dates ont changé
    if (updates.startDate || updates.endDate || updates.userId) {
      const startDate = updates.startDate ? new Date(updates.startDate) : new Date(updatedAbsence.startDate);
      const endDate = updates.endDate ? new Date(updates.endDate) : new Date(updatedAbsence.endDate);
      const userId = updates.userId || updatedAbsence.userId;
      
      updatedAbsence.lessons = this.detectAffectedLessons(userId, startDate, endDate);
    }

    // Validation des dates si elles ont changé
    if (updates.startDate || updates.endDate) {
      const startDate = updates.startDate ? new Date(updates.startDate) : new Date(updatedAbsence.startDate);
      const endDate = updates.endDate ? new Date(updates.endDate) : new Date(updatedAbsence.endDate);
      const validation = this.validateDates(startDate, endDate);
      if (!validation.valid) {
        throw new Error(validation.error);
      }
    }

    rawAbsences[index] = {
      ...updatedAbsence,
      id, // Garder l'ID original
      updatedAt: new Date(),
    };
    
    StorageService.set(this.STORAGE_KEY, rawAbsences);
    
    return this.getById(id);
  }

  /**
   * Approuve une absence
   */
  static approve(id: string, approvedBy: string): Absence | null {
    return this.update(id, {
      status: AbsenceStatus.APPROVED,
      approvedBy,
      approvedAt: new Date(),
    });
  }

  /**
   * Refuse une absence
   */
  static reject(id: string, approvedBy: string): Absence | null {
    return this.update(id, {
      status: AbsenceStatus.REJECTED,
      approvedBy,
      approvedAt: new Date(),
    });
  }

  /**
   * Annule une absence
   */
  static cancel(id: string): Absence | null {
    return this.update(id, {
      status: AbsenceStatus.CANCELLED,
    });
  }

  /**
   * Supprime une absence
   */
  static delete(id: string): boolean {
    const rawAbsences = StorageService.get<Absence[]>(this.STORAGE_KEY) || [];
    const filtered = rawAbsences.filter((a) => a.id !== id);
    
    if (filtered.length === rawAbsences.length) return false;
    
    StorageService.set(this.STORAGE_KEY, filtered);
    return true;
  }

  /**
   * Recherche des remplaçants disponibles pour une absence
   * Retourne les professeurs qui enseignent les mêmes instruments et qui sont disponibles
   */
  static findAvailableReplacements(absenceId: string): Teacher[] {
    const absence = this.getById(absenceId);
    if (!absence) return [];

    // Récupérer les leçons affectées pour déterminer les instruments nécessaires
    const affectedLessons = absence.lessons
      .map((lessonId) => LessonService.getById(lessonId))
      .filter((lesson): lesson is Lesson => lesson !== null);

    if (affectedLessons.length === 0) return [];

    // Extraire les instruments nécessaires
    const requiredInstruments = new Set<string>();
    affectedLessons.forEach((lesson) => {
      if (lesson && lesson.course && lesson.course.instrumentId) {
        requiredInstruments.add(lesson.course.instrumentId);
      }
    });

    // Charger tous les professeurs
    const teachers = StorageService.get<Teacher[]>('teachers') || [];

    // Filtrer les professeurs qui enseignent les instruments requis
    const availableTeachers = teachers.filter((teacher) => {
      // Ne pas inclure le professeur absent
      if (teacher.id === absence.userId) return false;

      // Vérifier si le professeur enseigne au moins un des instruments requis
      return teacher.instruments && teacher.instruments.some((instrumentId) =>
        requiredInstruments.has(instrumentId)
      );
    });

    // Vérifier la disponibilité (pas d'absence dans la même période)
    const startDate = new Date(absence.startDate);
    const endDate = new Date(absence.endDate);

    return availableTeachers.filter((teacher) => {
      const teacherAbsences = this.getByUserId(teacher.id);
      return !teacherAbsences.some((teacherAbsence) => {
        const absStart = new Date(teacherAbsence.startDate);
        const absEnd = new Date(teacherAbsence.endDate);
        // Vérifie s'il y a un chevauchement
        return (absStart <= endDate && absEnd >= startDate) && 
               teacherAbsence.status !== AbsenceStatus.CANCELLED;
      });
    });
  }
}

