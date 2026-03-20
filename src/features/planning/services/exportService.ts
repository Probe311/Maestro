import { Lesson } from '../../../shared/types';
import { LessonService } from './lessonService';
import { format } from 'date-fns';

export class ExportService {
  /**
   * Génère un fichier iCal à partir d'une liste de leçons
   */
  static exportToICal(lessons: Lesson[], filename: string = 'planning.ics'): void {
    const icalContent = this.generateICalContent(lessons);
    const blob = new Blob([icalContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Génère le contenu iCal
   */
  private static generateICalContent(lessons: Lesson[]): string {
    const lines: string[] = [];

    // En-tête iCal
    lines.push('BEGIN:VCALENDAR');
    lines.push('VERSION:2.0');
    lines.push('PRODID:-//Maestro Conservatoire//Planning//FR');
    lines.push('CALSCALE:GREGORIAN');
    lines.push('METHOD:PUBLISH');

    // Générer un événement pour chaque leçon
    lessons.forEach((lesson) => {
      lines.push('BEGIN:VEVENT');
      
      // UID unique
      lines.push(`UID:${lesson.id}@maestro-conservatoire`);
      
      // Date de début (format iCal: YYYYMMDDTHHmmss)
      const startDate = this.formatICalDate(new Date(lesson.date), lesson.startTime);
      lines.push(`DTSTART:${startDate}`);
      
      // Date de fin
      const endDate = this.formatICalDate(new Date(lesson.date), lesson.endTime);
      lines.push(`DTEND:${endDate}`);
      
      // Date de création
      const created = this.formatICalDateTime(lesson.createdAt);
      lines.push(`DTSTAMP:${created}`);
      
      // Date de dernière modification
      const modified = this.formatICalDateTime(lesson.updatedAt);
      lines.push(`LAST-MODIFIED:${modified}`);
      
      // Résumé (titre)
      lines.push(`SUMMARY:${this.escapeICalText(lesson.title)}`);
      
      // Description
      const description = this.buildDescription(lesson);
      if (description) {
        lines.push(`DESCRIPTION:${this.escapeICalText(description)}`);
      }
      
      // Localisation (salle)
      if (lesson.room) {
        lines.push(`LOCATION:${this.escapeICalText(lesson.room.name)}`);
      }
      
      // Statut
      lines.push('STATUS:CONFIRMED');
      
      // Transparence (OPAQUE = occupe le temps, TRANSPARENT = ne l'occupe pas)
      lines.push('TRANSP:OPAQUE');
      
      lines.push('END:VEVENT');
    });

    // Pied de page iCal
    lines.push('END:VCALENDAR');

    return lines.join('\r\n');
  }

  /**
   * Formate une date et heure au format iCal (YYYYMMDDTHHmmss)
   */
  private static formatICalDate(date: Date, time: string): string {
    const [hours, minutes] = time.split(':').map(Number);
    const dateTime = new Date(date);
    dateTime.setHours(hours, minutes, 0, 0);
    
    const year = dateTime.getFullYear();
    const month = String(dateTime.getMonth() + 1).padStart(2, '0');
    const day = String(dateTime.getDate()).padStart(2, '0');
    const hour = String(dateTime.getHours()).padStart(2, '0');
    const minute = String(dateTime.getMinutes()).padStart(2, '0');
    const second = String(dateTime.getSeconds()).padStart(2, '0');
    
    return `${year}${month}${day}T${hour}${minute}${second}`;
  }

  /**
   * Formate une date/heure complète au format iCal
   */
  private static formatICalDateTime(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    const second = String(date.getSeconds()).padStart(2, '0');
    
    return `${year}${month}${day}T${hour}${minute}${second}Z`;
  }

  /**
   * Échappe le texte pour iCal (remplace les caractères spéciaux)
   */
  private static escapeICalText(text: string): string {
    return text
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '');
  }

  /**
   * Construit la description de la leçon
   */
  private static buildDescription(lesson: Lesson): string {
    const parts: string[] = [];

    if (lesson.course) {
      parts.push(`Cours: ${lesson.course.name || lesson.title}`);
      if (lesson.course.instrument) {
        parts.push(`Instrument: ${lesson.course.instrument.name}`);
      }
    }

    if (lesson.teacher) {
      parts.push(`Professeur: ${lesson.teacher.firstName} ${lesson.teacher.lastName}`);
    }

    if (lesson.students && lesson.students.length > 0) {
      const studentNames = lesson.students
        .map((s) => `${s.student.firstName} ${s.student.lastName}`)
        .join(', ');
      parts.push(`Élèves: ${studentNames}`);
    }

    if (lesson.notes) {
      parts.push(`Notes: ${lesson.notes}`);
    }

    return parts.join('\\n');
  }

  /**
   * Exporte toutes les leçons du planning
   */
  static exportAllLessons(filename?: string): void {
    const lessons = LessonService.getAll();
    this.exportToICal(lessons, filename || 'planning-complet.ics');
  }

  /**
   * Exporte les leçons d'un professeur
   */
  static exportTeacherLessons(teacherId: string, filename?: string): void {
    const lessons = LessonService.getByTeacherId(teacherId);
    const teacherName = lessons[0]?.teacher?.lastName || 'professeur';
    this.exportToICal(lessons, filename || `planning-${teacherName}.ics`);
  }

  /**
   * Exporte les leçons d'un élève
   */
  static exportStudentLessons(studentId: string, filename?: string): void {
    const lessons = LessonService.getByStudentId(studentId);
    const studentName = lessons[0]?.students?.[0]?.student?.lastName || 'eleve';
    this.exportToICal(lessons, filename || `planning-${studentName}.ics`);
  }

  /**
   * Exporte les leçons d'une période
   */
  static exportDateRangeLessons(startDate: Date, endDate: Date, filename?: string): void {
    const lessons = LessonService.getByDateRange(startDate, endDate);
    const startStr = format(startDate, 'yyyy-MM-dd');
    const endStr = format(endDate, 'yyyy-MM-dd');
    this.exportToICal(lessons, filename || `planning-${startStr}-${endStr}.ics`);
  }
}

