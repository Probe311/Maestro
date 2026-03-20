import { Course, Lesson } from '../../../shared/types';
import { CourseService } from './courseService';
import { LessonService } from './lessonService';
import { ConflictService } from './conflictService';

export interface CourseConflict {
  type: 'teacher' | 'room' | 'student';
  courseId1: string;
  courseId2: string;
  lessonId1?: string; // Si conflit entre leçons générées
  lessonId2?: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  message: string;
  severity: 'error' | 'warning';
}

export class CourseConflictService {
  /**
   * Détecte les conflits entre créneaux récurrents de cours
   */
  static detectRecurringScheduleConflicts(courses?: Course[]): CourseConflict[] {
    const allCourses = courses || CourseService.getAll();
    const conflicts: CourseConflict[] = [];
    const processedPairs = new Set<string>();

    for (let i = 0; i < allCourses.length; i++) {
      const course1 = allCourses[i];
      if (!course1.schedule || course1.schedule.recurrence === 'once') continue;

      for (let j = i + 1; j < allCourses.length; j++) {
        const course2 = allCourses[j];
        if (!course2.schedule || course2.schedule.recurrence === 'once') continue;

        // Vérifier si les créneaux se chevauchent
        const conflict = this.checkScheduleConflict(course1, course2);
        if (conflict) {
          const pairKey = [course1.id, course2.id].sort().join('-');
          if (!processedPairs.has(pairKey)) {
            processedPairs.add(pairKey);
            conflicts.push(conflict);
          }
        }
      }
    }

    return conflicts;
  }

  /**
   * Vérifie si deux cours ont un conflit de planning récurrent
   */
  private static checkScheduleConflict(
    course1: Course,
    course2: Course
  ): CourseConflict | null {
    const schedule1 = course1.schedule;
    const schedule2 = course2.schedule;

    if (!schedule1 || !schedule2) return null;

    // Même jour de la semaine
    if (schedule1.dayOfWeek !== schedule2.dayOfWeek) return null;

    // Vérifier le chevauchement horaire
    const time1Start = this.parseTime(schedule1.startTime);
    const time1End = this.parseTime(schedule1.endTime);
    const time2Start = this.parseTime(schedule2.startTime);
    const time2End = this.parseTime(schedule2.endTime);

    const hasTimeOverlap =
      (time1Start < time2End && time1End > time2Start) ||
      (time2Start < time1End && time2End > time1Start);

    if (!hasTimeOverlap) return null;

    // Conflit de professeur
    if (course1.teacherId === course2.teacherId) {
      return {
        type: 'teacher',
        courseId1: course1.id,
        courseId2: course2.id,
        dayOfWeek: schedule1.dayOfWeek,
        startTime: schedule1.startTime,
        endTime: schedule1.endTime,
        message: `Le professeur ${course1.teacher?.firstName || ''} ${course1.teacher?.lastName || ''} a deux cours en même temps : "${course1.title}" et "${course2.title}"`,
        severity: 'error',
      };
    }

    // Conflit de salle
    if (course1.roomId && course2.roomId && course1.roomId === course2.roomId) {
      return {
        type: 'room',
        courseId1: course1.id,
        courseId2: course2.id,
        dayOfWeek: schedule1.dayOfWeek,
        startTime: schedule1.startTime,
        endTime: schedule1.endTime,
        message: `La salle ${course1.room?.name || ''} est utilisée par deux cours en même temps : "${course1.title}" et "${course2.title}"`,
        severity: 'error',
      };
    }

    // Conflit d'élève (vérifier si des élèves sont communs)
    const students1 = new Set(course1.students.map((s) => s.studentId));
    const students2 = new Set(course2.students.map((s) => s.studentId));
    const commonStudents = [...students1].filter((id) => students2.has(id));

    if (commonStudents.length > 0) {
      return {
        type: 'student',
        courseId1: course1.id,
        courseId2: course2.id,
        dayOfWeek: schedule1.dayOfWeek,
        startTime: schedule1.startTime,
        endTime: schedule1.endTime,
        message: `${commonStudents.length} élève(s) sont inscrits aux deux cours en même temps : "${course1.title}" et "${course2.title}"`,
        severity: 'warning',
      };
    }

    return null;
  }

  /**
   * Détecte les conflits entre leçons générées
   */
  static detectLessonConflicts(lessons?: Lesson[]): CourseConflict[] {
    const allLessons = lessons || LessonService.getAll();
    const conflicts: CourseConflict[] = [];
    const processedPairs = new Set<string>();

    for (let i = 0; i < allLessons.length; i++) {
      const lesson1 = allLessons[i];
      const lessonConflicts = ConflictService.detectConflicts(lesson1, allLessons);

      lessonConflicts.forEach((conflict) => {
        const pairKey = [conflict.lessonId, conflict.conflictingLessonId]
          .sort()
          .join('-');

        if (!processedPairs.has(pairKey)) {
          processedPairs.add(pairKey);
          const lesson2 = allLessons.find((l) => l.id === conflict.conflictingLessonId);
          if (lesson2 && lesson1.courseId && lesson2.courseId) {
            conflicts.push({
              type: conflict.type,
              courseId1: lesson1.courseId,
              courseId2: lesson2.courseId,
              lessonId1: lesson1.id,
              lessonId2: lesson2.id,
              dayOfWeek: new Date(lesson1.date).getDay(),
              startTime: lesson1.startTime,
              endTime: lesson1.endTime,
              message: conflict.message,
              severity: conflict.severity,
            });
          }
        }
      });
    }

    return conflicts;
  }

  /**
   * Détecte tous les conflits (créneaux récurrents + leçons générées)
   */
  static detectAllConflicts(courses?: Course[], lessons?: Lesson[]): CourseConflict[] {
    const recurringConflicts = this.detectRecurringScheduleConflicts(courses);
    const lessonConflicts = this.detectLessonConflicts(lessons);

    // Combiner et dédupliquer
    const allConflicts = [...recurringConflicts, ...lessonConflicts];
    const uniqueConflicts: CourseConflict[] = [];
    const seen = new Set<string>();

    allConflicts.forEach((conflict) => {
      // Créer une clé unique pour chaque conflit
      const key = conflict.lessonId1 && conflict.lessonId2
        ? `${conflict.lessonId1}-${conflict.lessonId2}`
        : `${conflict.courseId1}-${conflict.courseId2}-${conflict.dayOfWeek}-${conflict.startTime}`;

      if (!seen.has(key)) {
        seen.add(key);
        uniqueConflicts.push(conflict);
      }
    });

    return uniqueConflicts;
  }

  /**
   * Parse une heure (format HH:mm) en minutes depuis minuit
   */
  private static parseTime(time: string): number {
    const parts = time.split(':');
    if (parts.length < 2) return 0;
    const hours = parseInt(parts[0], 10) || 0;
    const minutes = parseInt(parts[1], 10) || 0;
    return hours * 60 + minutes;
  }
}

