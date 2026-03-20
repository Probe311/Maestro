import { Course, CourseSchedule, RecurrenceType, Lesson, LessonType } from '../../../shared/types';
import { CourseService } from './courseService';
import { LessonService } from './lessonService';
import { LessonStatus } from '../../../shared/constants/status';

export interface RecurrenceException {
  date: Date;
  reason?: string;
}

/**
 * Service de gestion des récurrences pour la génération automatique de leçons
 */
export class RecurrenceService {
  /**
   * Calcule les dates de récurrence selon le type et la période
   */
  static calculateRecurrenceDates(
    schedule: CourseSchedule,
    startDate: Date,
    endDate: Date,
    exceptions: RecurrenceException[] = []
  ): Date[] {
    const dates: Date[] = [];
    const currentDate = new Date(startDate);
    const end = new Date(endDate);
    
    // Normaliser les dates (heure à minuit pour comparaison)
    currentDate.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    // Convertir les exceptions en Set pour recherche rapide
    const exceptionDates = new Set(
      exceptions.map(ex => {
        const d = new Date(ex.date);
        d.setHours(0, 0, 0, 0);
        return d.getTime();
      })
    );

    switch (schedule.recurrence) {
      case RecurrenceType.ONCE:
        // Une seule date
        if (currentDate <= end && !exceptionDates.has(currentDate.getTime())) {
          dates.push(new Date(currentDate));
        }
        break;

      case RecurrenceType.WEEKLY:
        // Hebdomadaire : même jour de la semaine chaque semaine
        while (currentDate <= end) {
          // Vérifier si c'est le bon jour de la semaine
          if (currentDate.getDay() === schedule.dayOfWeek) {
            if (!exceptionDates.has(currentDate.getTime())) {
              dates.push(new Date(currentDate));
            }
            // Passer à la semaine suivante
            currentDate.setDate(currentDate.getDate() + 7);
          } else {
            // Avancer jusqu'au bon jour
            const daysUntilTarget = (schedule.dayOfWeek - currentDate.getDay() + 7) % 7;
            currentDate.setDate(currentDate.getDate() + (daysUntilTarget || 7));
          }
        }
        break;

      case RecurrenceType.BIWEEKLY:
        // Bihebdomadaire : toutes les 2 semaines
        while (currentDate <= end) {
          if (currentDate.getDay() === schedule.dayOfWeek) {
            if (!exceptionDates.has(currentDate.getTime())) {
              dates.push(new Date(currentDate));
            }
            // Passer à 2 semaines plus tard
            currentDate.setDate(currentDate.getDate() + 14);
          } else {
            const daysUntilTarget = (schedule.dayOfWeek - currentDate.getDay() + 7) % 7;
            currentDate.setDate(currentDate.getDate() + (daysUntilTarget || 14));
          }
        }
        break;

      case RecurrenceType.MONTHLY:
        // Mensuel : même jour du mois chaque mois
        while (currentDate <= end) {
          if (currentDate.getDay() === schedule.dayOfWeek) {
            if (!exceptionDates.has(currentDate.getTime())) {
              dates.push(new Date(currentDate));
            }
            // Passer au mois suivant
            currentDate.setMonth(currentDate.getMonth() + 1);
            // Ajuster le jour si le mois suivant n'a pas assez de jours
            const targetDay = currentDate.getDate();
            const lastDayOfMonth = new Date(
              currentDate.getFullYear(),
              currentDate.getMonth() + 1,
              0
            ).getDate();
            if (targetDay > lastDayOfMonth) {
              currentDate.setDate(lastDayOfMonth);
            }
          } else {
            // Avancer jusqu'au bon jour
            const daysUntilTarget = (schedule.dayOfWeek - currentDate.getDay() + 7) % 7;
            currentDate.setDate(currentDate.getDate() + daysUntilTarget);
          }
        }
        break;
    }

    return dates;
  }

  /**
   * Génère les leçons à partir d'un cours avec récurrence
   */
  static generateLessonsFromCourse(
    courseId: string,
    exceptions: RecurrenceException[] = []
  ): Lesson[] {
    const course = CourseService.getById(courseId);
    if (!course) {
      throw new Error('Cours introuvable');
    }

    // Vérifier que le cours a un planning récurrent
    if (!course.schedule || course.schedule.recurrence === RecurrenceType.ONCE) {
      throw new Error('Le cours n\'a pas de récurrence configurée');
    }

    // Calculer les dates de récurrence
    const dates = this.calculateRecurrenceDates(
      course.schedule,
      course.startDate,
      course.endDate,
      exceptions
    );

    // Vérifier les leçons existantes pour éviter les doublons
    const existingLessons = LessonService.getByCourseId(courseId);
    const existingDates = new Set(
      existingLessons.map(lesson => {
        const d = new Date(lesson.date);
        d.setHours(0, 0, 0, 0);
        return d.getTime();
      })
    );

    // Générer les leçons pour chaque date
    const newLessons: Lesson[] = [];
    const { startTime, endTime } = course.schedule;

    for (const date of dates) {
      // Vérifier si une leçon existe déjà pour cette date
      const dateKey = date.getTime();
      if (existingDates.has(dateKey)) {
        continue;
      }

      // Créer les étudiants de la leçon à partir des étudiants du cours
      const lessonStudents = course.students
        .filter(cs => cs.status === 'active')
        .map(cs => ({
          id: Math.random().toString(36).substring(2, 15),
          lessonId: '', // Sera rempli après création
          studentId: cs.studentId,
          student: cs.student,
          attendance: 'pending' as any,
        }));

      // Créer la leçon
      const lesson: Omit<Lesson, 'id' | 'createdAt' | 'updatedAt'> = {
        courseId: course.id,
        course: course,
        title: course.title,
        date: new Date(date),
        startTime: startTime,
        endTime: endTime,
        roomId: course.roomId,
        room: course.room,
        teacherId: course.teacherId,
        teacher: course.teacher,
        students: lessonStudents,
        status: LessonStatus.SCHEDULED,
        type: LessonType.REGULAR,
      };

      // Créer la leçon via le service
      const createdLesson = LessonService.create(lesson);
      
      // Mettre à jour les IDs des étudiants
      const updatedStudents = lessonStudents.map(ls => ({
        ...ls,
        lessonId: createdLesson.id,
      }));
      
      LessonService.update(createdLesson.id, {
        students: updatedStudents,
      });

      newLessons.push(createdLesson);
    }

    return newLessons;
  }

  /**
   * Prévisualise les dates qui seront générées sans créer les leçons
   */
  static previewRecurrenceDates(
    schedule: CourseSchedule,
    startDate: Date,
    endDate: Date,
    exceptions: RecurrenceException[] = []
  ): Date[] {
    return this.calculateRecurrenceDates(schedule, startDate, endDate, exceptions);
  }

  /**
   * Vérifie si un cours a des leçons non générées
   */
  static hasUngeneratedLessons(courseId: string): boolean {
    const course = CourseService.getById(courseId);
    if (!course || !course.schedule || course.schedule.recurrence === RecurrenceType.ONCE) {
      return false;
    }

    const existingLessons = LessonService.getByCourseId(courseId);
    const expectedDates = this.calculateRecurrenceDates(
      course.schedule,
      course.startDate,
      course.endDate
    );

    // Vérifier si toutes les dates attendues ont une leçon
    const existingDates = new Set(
      existingLessons.map(lesson => {
        const d = new Date(lesson.date);
        d.setHours(0, 0, 0, 0);
        return d.getTime();
      })
    );

    return expectedDates.some(date => {
      const dateKey = new Date(date).setHours(0, 0, 0, 0);
      return !existingDates.has(dateKey);
    });
  }

  /**
   * Met à jour les leçons existantes lors de la modification d'un cours
   */
  static updateLessonsFromCourse(
    courseId: string,
    options: {
      updateSchedule?: boolean;
      updateStudents?: boolean;
      deleteUngenerated?: boolean;
    } = {}
  ): {
    updated: Lesson[];
    deleted: Lesson[];
    errors: string[];
  } {
    const course = CourseService.getById(courseId);
    if (!course) {
      return { updated: [], deleted: [], errors: ['Cours introuvable'] };
    }

    const existingLessons = LessonService.getByCourseId(courseId);
    const updated: Lesson[] = [];
    const deleted: Lesson[] = [];
    const errors: string[] = [];

    // Mettre à jour les leçons existantes
    for (const lesson of existingLessons) {
      try {
        const updates: Partial<Lesson> = {};

        if (options.updateSchedule && course.schedule) {
          updates.startTime = course.schedule.startTime;
          updates.endTime = course.schedule.endTime;
          updates.roomId = course.roomId;
          updates.room = course.room;
        }

        if (options.updateStudents) {
          const lessonStudents = course.students
            .filter(cs => cs.status === 'active')
            .map(cs => ({
              id: Math.random().toString(36).substring(2, 15),
              lessonId: lesson.id,
              studentId: cs.studentId,
              student: cs.student,
              attendance: 'pending' as any,
            }));
          updates.students = lessonStudents;
        }

        if (Object.keys(updates).length > 0) {
          const updatedLesson = LessonService.update(lesson.id, updates);
          if (updatedLesson) {
            updated.push(updatedLesson);
          }
        }
      } catch (error) {
        errors.push(`Erreur lors de la mise à jour de la leçon ${lesson.id}: ${error}`);
      }
    }

    // Supprimer les leçons qui ne correspondent plus au planning
    if (options.deleteUngenerated && course.schedule) {
      const expectedDates = this.calculateRecurrenceDates(
        course.schedule,
        course.startDate,
        course.endDate
      );
      const expectedDateKeys = new Set(
        expectedDates.map(date => {
          const d = new Date(date);
          d.setHours(0, 0, 0, 0);
          return d.getTime();
        })
      );

      for (const lesson of existingLessons) {
        const lessonDate = new Date(lesson.date);
        lessonDate.setHours(0, 0, 0, 0);
        const lessonDateKey = lessonDate.getTime();

        if (!expectedDateKeys.has(lessonDateKey)) {
          try {
            LessonService.delete(lesson.id);
            deleted.push(lesson);
          } catch (error) {
            errors.push(`Erreur lors de la suppression de la leçon ${lesson.id}: ${error}`);
          }
        }
      }
    }

    return { updated, deleted, errors };
  }
}

