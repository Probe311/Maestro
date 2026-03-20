import { Lesson, Teacher, LessonType } from '../../../shared/types';
import { AbsenceService } from './absenceService';
import { LessonService } from './lessonService';
import { TeacherService } from '../../teachers/services/teacherService';
import { InstrumentService } from '../../instruments/services/instrumentService';

export interface ReplacementAssignment {
  absenceId: string;
  replacementTeacherId: string;
  lessonIds: string[];
}

export class ReplacementService {
  /**
   * Recherche les remplaçants disponibles pour une absence
   * Filtre par compétences (instruments) et disponibilité
   */
  static findAvailableReplacements(absenceId: string): Teacher[] {
    return AbsenceService.findAvailableReplacements(absenceId);
  }

  /**
   * Vérifie si un professeur peut remplacer pour une absence
   * Vérifie les compétences et la disponibilité
   */
  static canReplace(teacherId: string, absenceId: string): {
    canReplace: boolean;
    reasons: string[];
  } {
    const absence = AbsenceService.getById(absenceId);
    if (!absence) {
      return { canReplace: false, reasons: ['Absence introuvable'] };
    }

    const teacher = TeacherService.getById(teacherId);
    if (!teacher) {
      return { canReplace: false, reasons: ['Professeur introuvable'] };
    }

    const reasons: string[] = [];

    // Vérifier que ce n'est pas le professeur absent
    if (teacher.id === absence.userId) {
      reasons.push('Le professeur ne peut pas se remplacer lui-même');
    }

    // Récupérer les leçons affectées pour déterminer les instruments nécessaires
    const affectedLessons = absence.lessons
      .map((lessonId) => LessonService.getById(lessonId))
      .filter((lesson): lesson is Lesson => lesson !== null);

    if (affectedLessons.length === 0) {
      return { canReplace: true, reasons: [] };
    }

    // Extraire les instruments nécessaires
    const requiredInstruments = new Set<string>();
    affectedLessons.forEach((lesson) => {
      if (lesson.course && lesson.course.instrumentId) {
        requiredInstruments.add(lesson.course.instrumentId);
      }
    });

    // Vérifier si le professeur enseigne les instruments requis
    const teacherInstruments = teacher.instruments || [];
    const missingInstruments: string[] = [];
    
    requiredInstruments.forEach((instrumentId) => {
      if (!teacherInstruments.includes(instrumentId)) {
        const instruments = InstrumentService.getAll();
        const instrument = instruments.find((i) => i.id === instrumentId);
        missingInstruments.push(instrument?.name || instrumentId);
      }
    });

    if (missingInstruments.length > 0) {
      reasons.push(`Le professeur n'enseigne pas : ${missingInstruments.join(', ')}`);
    }

    // Vérifier la disponibilité (pas d'absence dans la même période)
    const startDate = new Date(absence.startDate);
    const endDate = new Date(absence.endDate);
    const teacherAbsences = AbsenceService.getByUserId(teacher.id);
    
    const hasConflictingAbsence = teacherAbsences.some((teacherAbsence) => {
      if (teacherAbsence.status === 'cancelled') return false;
      const absStart = new Date(teacherAbsence.startDate);
      const absEnd = new Date(teacherAbsence.endDate);
      // Vérifie s'il y a un chevauchement
      return absStart <= endDate && absEnd >= startDate;
    });

    if (hasConflictingAbsence) {
      reasons.push('Le professeur a une absence dans la même période');
    }

    // Vérifier les conflits de planning
    const hasPlanningConflict = affectedLessons.some((lesson) => {
      const lessonDate = new Date(lesson.date);
      const allLessons = LessonService.getAll();
      const teacherLessons = allLessons.filter((l) => l.teacherId === teacherId);
      
      return teacherLessons.some((teacherLesson) => {
        if (teacherLesson.id === lesson.id) return false;
        const teacherLessonDate = new Date(teacherLesson.date);
        
        // Vérifier si c'est le même jour
        if (teacherLessonDate.toDateString() !== lessonDate.toDateString()) {
          return false;
        }

        // Vérifier si les créneaux se chevauchent
        const lessonStart = this.parseTime(lessonDate, lesson.startTime);
        const lessonEnd = this.parseTime(lessonDate, lesson.endTime);
        const teacherStart = this.parseTime(teacherLessonDate, teacherLesson.startTime);
        const teacherEnd = this.parseTime(teacherLessonDate, teacherLesson.endTime);

        return lessonStart < teacherEnd && teacherStart < lessonEnd;
      });
    });

    if (hasPlanningConflict) {
      reasons.push('Le professeur a déjà des cours aux mêmes horaires');
    }

    return {
      canReplace: reasons.length === 0,
      reasons,
    };
  }

  /**
   * Parse une heure (format HH:mm) et la combine avec une date
   */
  private static parseTime(date: Date, time: string): Date {
    if (!time) {
      return date;
    }
    const timeParts = time.split(':');
    if (timeParts.length < 2) {
      return date;
    }
    const hours = parseInt(timeParts[0], 10) || 0;
    const minutes = parseInt(timeParts[1], 10) || 0;
    const result = new Date(date);
    result.setHours(hours, minutes, 0, 0);
    return result;
  }

  /**
   * Assigne un remplaçant à une absence
   * Met à jour automatiquement toutes les leçons affectées
   */
  static assignReplacement(assignment: ReplacementAssignment): {
    success: boolean;
    updatedLessons: Lesson[];
    errors: string[];
  } {
    const errors: string[] = [];
    const updatedLessons: Lesson[] = [];

    // Vérifier que le remplaçant peut remplacer
    const canReplace = this.canReplace(assignment.replacementTeacherId, assignment.absenceId);
    if (!canReplace.canReplace) {
      return {
        success: false,
        updatedLessons: [],
        errors: canReplace.reasons,
      };
    }

    // Mettre à jour l'absence avec le remplaçant
    const absence = AbsenceService.getById(assignment.absenceId);
    if (!absence) {
      return {
        success: false,
        updatedLessons: [],
        errors: ['Absence introuvable'],
      };
    }

    AbsenceService.update(assignment.absenceId, {
      replacementId: assignment.replacementTeacherId,
    });

    // Mettre à jour les leçons
    const lessonIds = assignment.lessonIds.length > 0 
      ? assignment.lessonIds 
      : absence.lessons;

    lessonIds.forEach((lessonId) => {
      const lesson = LessonService.getById(lessonId);
      if (!lesson) {
        errors.push(`Leçon ${lessonId} introuvable`);
        return;
      }

      // Mettre à jour le professeur de la leçon
      const updatedLesson = LessonService.update(lessonId, {
        teacherId: assignment.replacementTeacherId,
        type: LessonType.REPLACEMENT,
      });

      if (updatedLesson) {
        updatedLessons.push(updatedLesson);
      } else {
        errors.push(`Impossible de mettre à jour la leçon ${lessonId}`);
      }
    });

    return {
      success: errors.length === 0,
      updatedLessons,
      errors,
    };
  }

  /**
   * Retire le remplaçant d'une absence
   * Remet les leçons à leur état initial si possible
   */
  static removeReplacement(absenceId: string): {
    success: boolean;
    updatedLessons: Lesson[];
    errors: string[];
  } {
    const errors: string[] = [];
    const updatedLessons: Lesson[] = [];

    const absence = AbsenceService.getById(absenceId);
    if (!absence || !absence.replacementId) {
      return {
        success: false,
        updatedLessons: [],
        errors: ['Absence introuvable ou sans remplaçant'],
      };
    }

    // Remettre le professeur original
    const originalTeacherId = absence.userId;

    // Mettre à jour les leçons
    absence.lessons.forEach((lessonId) => {
      const lesson = LessonService.getById(lessonId);
      if (!lesson) {
        errors.push(`Leçon ${lessonId} introuvable`);
        return;
      }

      // Remettre le professeur original et le type de leçon
      const updatedLesson = LessonService.update(lessonId, {
        teacherId: originalTeacherId,
        type: LessonType.REGULAR,
      });

      if (updatedLesson) {
        updatedLessons.push(updatedLesson);
      } else {
        errors.push(`Impossible de mettre à jour la leçon ${lessonId}`);
      }
    });

    // Retirer le remplaçant de l'absence
    AbsenceService.update(absenceId, {
      replacementId: undefined,
    });

    return {
      success: errors.length === 0,
      updatedLessons,
      errors,
    };
  }
}

