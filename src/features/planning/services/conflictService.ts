import { Lesson, Teacher, Room, Student } from '../../../shared/types';
import { LessonService } from './lessonService';
import { StorageService } from '../../../shared/services/storageService';
import { isSameDay, addMinutes, parse, format } from 'date-fns';

export interface Conflict {
  type: 'teacher' | 'room' | 'student';
  lessonId: string;
  conflictingLessonId: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface ConflictResolution {
  conflict: Conflict;
  suggestedTime?: string;
  suggestedDate?: Date;
  suggestedRoomId?: string;
  reason: string;
}

export class ConflictService {
  /**
   * Détecte tous les conflits pour une leçon donnée
   * @param lesson La leçon à vérifier
   * @param lessonsToCheck Liste optionnelle de leçons à vérifier (si non fournie, charge toutes les leçons)
   */
  static detectConflicts(lesson: Lesson, lessonsToCheck?: Lesson[]): Conflict[] {
    const conflicts: Conflict[] = [];
    
    // Utiliser la liste fournie ou charger toutes les leçons
    const allLessons = lessonsToCheck || LessonService.getAll();
    
    // Ignorer la leçon elle-même
    const otherLessons = allLessons.filter((l) => l.id !== lesson.id);

    // Conflit de professeur (même professeur, même créneau)
    const teacherConflicts = this.detectTeacherConflicts(lesson, otherLessons);
    conflicts.push(...teacherConflicts);

    // Conflit de salle (même salle, même créneau)
    if (lesson.roomId) {
      const roomConflicts = this.detectRoomConflicts(lesson, otherLessons);
      conflicts.push(...roomConflicts);
    }

    // Conflit d'élève (même élève, créneaux qui se chevauchent)
    const studentConflicts = this.detectStudentConflicts(lesson, otherLessons);
    conflicts.push(...studentConflicts);

    return conflicts;
  }

  /**
   * Détecte les conflits de professeur
   */
  private static detectTeacherConflicts(lesson: Lesson, otherLessons: Lesson[]): Conflict[] {
    const conflicts: Conflict[] = [];
    const lessonDate = new Date(lesson.date);
    const lessonStart = this.parseTime(lessonDate, lesson.startTime);
    const lessonEnd = this.parseTime(lessonDate, lesson.endTime);

    otherLessons.forEach((otherLesson) => {
      if (otherLesson.teacherId === lesson.teacherId) {
        const otherDate = new Date(otherLesson.date);
        const otherStart = this.parseTime(otherDate, otherLesson.startTime);
        const otherEnd = this.parseTime(otherDate, otherLesson.endTime);

        // Vérifie si les créneaux se chevauchent
        if (this.isTimeOverlapping(lessonStart, lessonEnd, otherStart, otherEnd)) {
          conflicts.push({
            type: 'teacher',
            lessonId: lesson.id,
            conflictingLessonId: otherLesson.id,
            message: `Le professeur a déjà un cours à ${otherLesson.startTime} le ${format(otherDate, 'dd/MM/yyyy')}`,
            severity: 'error',
          });
        }
      }
    });

    return conflicts;
  }

  /**
   * Détecte les conflits de salle
   */
  private static detectRoomConflicts(lesson: Lesson, otherLessons: Lesson[]): Conflict[] {
    const conflicts: Conflict[] = [];
    
    if (!lesson.roomId) return conflicts;

    const lessonDate = new Date(lesson.date);
    const lessonStart = this.parseTime(lessonDate, lesson.startTime);
    const lessonEnd = this.parseTime(lessonDate, lesson.endTime);

    otherLessons.forEach((otherLesson) => {
      if (otherLesson.roomId === lesson.roomId) {
        const otherDate = new Date(otherLesson.date);
        const otherStart = this.parseTime(otherDate, otherLesson.startTime);
        const otherEnd = this.parseTime(otherDate, otherLesson.endTime);

        // Vérifie si les créneaux se chevauchent
        if (this.isTimeOverlapping(lessonStart, lessonEnd, otherStart, otherEnd)) {
          const rooms = StorageService.get<Room[]>('rooms') || [];
          const room = rooms.find((r) => r.id === lesson.roomId);
          conflicts.push({
            type: 'room',
            lessonId: lesson.id,
            conflictingLessonId: otherLesson.id,
            message: `La salle ${room?.name || 'sélectionnée'} est déjà occupée à ${otherLesson.startTime} le ${format(otherDate, 'dd/MM/yyyy')}`,
            severity: 'error',
          });
        }
      }
    });

    return conflicts;
  }

  /**
   * Détecte les conflits d'élève
   */
  private static detectStudentConflicts(lesson: Lesson, otherLessons: Lesson[]): Conflict[] {
    const conflicts: Conflict[] = [];
    
    if (!lesson.students || lesson.students.length === 0) return conflicts;

    const lessonDate = new Date(lesson.date);
    const lessonStart = this.parseTime(lessonDate, lesson.startTime);
    const lessonEnd = this.parseTime(lessonDate, lesson.endTime);

    // Extraire les IDs des élèves de la leçon
    const studentIds = lesson.students.map((s) => s.studentId);

    otherLessons.forEach((otherLesson) => {
      if (!otherLesson.students || otherLesson.students.length === 0) return;

      // Vérifier si un élève est présent dans les deux leçons
      const commonStudents = otherLesson.students.filter((s) => 
        studentIds.includes(s.studentId)
      );

      if (commonStudents.length > 0) {
        const otherDate = new Date(otherLesson.date);
        const otherStart = this.parseTime(otherDate, otherLesson.startTime);
        const otherEnd = this.parseTime(otherDate, otherLesson.endTime);

        // Vérifie si les créneaux se chevauchent
        if (this.isTimeOverlapping(lessonStart, lessonEnd, otherStart, otherEnd)) {
          const students = StorageService.get<Student[]>('students') || [];
          const studentNames = commonStudents
            .map((s) => {
              const student = students.find((st) => st.id === s.studentId);
              return student ? `${student.firstName} ${student.lastName}` : '';
            })
            .filter((name) => name !== '')
            .join(', ');

          conflicts.push({
            type: 'student',
            lessonId: lesson.id,
            conflictingLessonId: otherLesson.id,
            message: `${studentNames} ${commonStudents.length === 1 ? 'a' : 'ont'} déjà un cours à ${otherLesson.startTime} le ${format(otherDate, 'dd/MM/yyyy')}`,
            severity: 'warning',
          });
        }
      }
    });

    return conflicts;
  }

  /**
   * Vérifie si deux créneaux horaires se chevauchent
   */
  private static isTimeOverlapping(
    start1: Date,
    end1: Date,
    start2: Date,
    end2: Date
  ): boolean {
    // Vérifie si les dates sont les mêmes
    if (!isSameDay(start1, start2)) return false;

    // Vérifie le chevauchement
    return start1 < end2 && start2 < end1;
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
   * Détecte tous les conflits dans le planning
   * @param lessonsToCheck Liste optionnelle de leçons à vérifier (si non fournie, charge toutes les leçons)
   */
  static detectAllConflicts(lessonsToCheck?: Lesson[]): Conflict[] {
    const allLessons = lessonsToCheck || LessonService.getAll();
    const allConflicts: Conflict[] = [];
    const processedPairs = new Set<string>();

    allLessons.forEach((lesson) => {
      const conflicts = this.detectConflicts(lesson, allLessons);
      conflicts.forEach((conflict) => {
        // Éviter les doublons (conflit A-B et B-A)
        const pairKey = [conflict.lessonId, conflict.conflictingLessonId]
          .sort()
          .join('-');
        
        if (!processedPairs.has(pairKey)) {
          processedPairs.add(pairKey);
          allConflicts.push(conflict);
        }
      });
    });

    return allConflicts;
  }

  /**
   * Suggère des créneaux alternatifs pour résoudre un conflit
   */
  static suggestAlternatives(lesson: Lesson, conflict: Conflict): ConflictResolution[] {
    const suggestions: ConflictResolution[] = [];
    const conflictingLesson = LessonService.getById(conflict.conflictingLessonId);
    
    if (!conflictingLesson) return suggestions;

    const lessonDate = new Date(lesson.date);
    const lessonStart = this.parseTime(lessonDate, lesson.startTime);
    const lessonEnd = this.parseTime(lessonDate, lesson.endTime);
    const duration = lessonEnd.getTime() - lessonStart.getTime();

    // Suggestion 1 : Décaler la leçon de 30 minutes après
    const suggestedTime1 = addMinutes(lessonStart, 30);
    const suggestedEnd1 = new Date(suggestedTime1.getTime() + duration);
    const timeStr1 = format(suggestedTime1, 'HH:mm');
    
    if (this.isTimeSlotAvailable(lesson, suggestedTime1, suggestedEnd1, conflict.type)) {
      suggestions.push({
        conflict,
        suggestedTime: timeStr1,
        suggestedDate: suggestedTime1,
        reason: `Décaler la leçon de 30 minutes (${timeStr1})`,
      });
    }

    // Suggestion 2 : Décaler la leçon de 1 heure avant
    const suggestedTime2 = addMinutes(lessonStart, -60);
    const suggestedEnd2 = new Date(suggestedTime2.getTime() + duration);
    const timeStr2 = format(suggestedTime2, 'HH:mm');
    
    if (suggestedTime2 >= new Date(lessonDate.setHours(7, 0, 0, 0))) {
      if (this.isTimeSlotAvailable(lesson, suggestedTime2, suggestedEnd2, conflict.type)) {
        suggestions.push({
          conflict,
          suggestedTime: timeStr2,
          suggestedDate: suggestedTime2,
          reason: `Décaler la leçon d'1 heure avant (${timeStr2})`,
        });
      }
    }

    // Suggestion 3 : Changer de salle (si conflit de salle)
    if (conflict.type === 'room' && lesson.roomId) {
      const rooms = StorageService.get<Room[]>('rooms') || [];
      const availableRooms = rooms.filter((room) => {
        if (room.id === lesson.roomId) return false;
        // Vérifier si la salle est disponible au même créneau
        return this.isRoomAvailableAtTime(room.id, lessonDate, lesson.startTime, lesson.endTime);
      });

      if (availableRooms.length > 0) {
        suggestions.push({
          conflict,
          suggestedRoomId: availableRooms[0].id,
          reason: `Utiliser la salle ${availableRooms[0].name} à la place`,
        });
      }
    }

    return suggestions;
  }

  /**
   * Vérifie si un créneau horaire est disponible
   */
  private static isTimeSlotAvailable(
    lesson: Lesson,
    start: Date,
    end: Date,
    conflictType: 'teacher' | 'room' | 'student',
    lessonsToCheck?: Lesson[]
  ): boolean {
    const allLessons = lessonsToCheck || LessonService.getAll();
    const otherLessons = allLessons.filter((l) => l.id !== lesson.id);

    // Vérifier selon le type de conflit
    if (conflictType === 'teacher') {
      return !otherLessons.some((l) => {
        if (l.teacherId !== lesson.teacherId) return false;
        const lDate = new Date(l.date);
        const lStart = this.parseTime(lDate, l.startTime);
        const lEnd = this.parseTime(lDate, l.endTime);
        return this.isTimeOverlapping(start, end, lStart, lEnd);
      });
    }

    if (conflictType === 'room' && lesson.roomId) {
      return !otherLessons.some((l) => {
        if (l.roomId !== lesson.roomId) return false;
        const lDate = new Date(l.date);
        const lStart = this.parseTime(lDate, l.startTime);
        const lEnd = this.parseTime(lDate, l.endTime);
        return this.isTimeOverlapping(start, end, lStart, lEnd);
      });
    }

    if (conflictType === 'student') {
      const studentIds = lesson.students.map((s) => s.studentId);
      return !otherLessons.some((l) => {
        if (!l.students || l.students.length === 0) return false;
        const hasCommonStudent = l.students.some((s) => studentIds.includes(s.studentId));
        if (!hasCommonStudent) return false;
        const lDate = new Date(l.date);
        const lStart = this.parseTime(lDate, l.startTime);
        const lEnd = this.parseTime(lDate, l.endTime);
        return this.isTimeOverlapping(start, end, lStart, lEnd);
      });
    }

    return true;
  }

  /**
   * Vérifie si une salle est disponible à un créneau donné
   */
  private static isRoomAvailableAtTime(
    roomId: string,
    date: Date,
    startTime: string,
    endTime: string,
    lessonsToCheck?: Lesson[]
  ): boolean {
    const allLessons = lessonsToCheck || LessonService.getAll();
    const start = this.parseTime(date, startTime);
    const end = this.parseTime(date, endTime);

    return !allLessons.some((lesson) => {
      if (lesson.roomId !== roomId) return false;
      const lessonDate = new Date(lesson.date);
      const lessonStart = this.parseTime(lessonDate, lesson.startTime);
      const lessonEnd = this.parseTime(lessonDate, lesson.endTime);
      return this.isTimeOverlapping(start, end, lessonStart, lessonEnd);
    });
  }
}

