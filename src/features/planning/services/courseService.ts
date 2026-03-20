import { Course } from '../../../shared/types';
import { StorageService } from '../../../shared/services/storageService';
import { RecurrenceService } from './recurrenceService';

export class CourseService {
  private static readonly STORAGE_KEY = 'courses';

  /**
   * Récupère tous les cours
   */
  static getAll(): Course[] {
    const courses = StorageService.get<Course[]>(this.STORAGE_KEY) || [];
    // Normaliser les dates
    return courses.map((course) => ({
      ...course,
      startDate: course.startDate instanceof Date ? course.startDate : new Date(course.startDate),
      endDate: course.endDate instanceof Date ? course.endDate : new Date(course.endDate),
      createdAt: course.createdAt instanceof Date ? course.createdAt : new Date(course.createdAt),
      updatedAt: course.updatedAt instanceof Date ? course.updatedAt : new Date(course.updatedAt),
    }));
  }

  /**
   * Récupère un cours par ID
   */
  static getById(id: string): Course | null {
    const courses = this.getAll();
    return courses.find((c) => c.id === id) || null;
  }

  /**
   * Crée un nouveau cours
   */
  static create(course: Omit<Course, 'id' | 'createdAt' | 'updatedAt' | 'lessons' | 'students' | 'currentStudents'> & { 
    students?: Course['students'];
    lessons?: Course['lessons'];
  }): Course {
    const courses = this.getAll();
    const newCourse: Course = {
      ...course,
      id: Math.random().toString(36).substring(2, 15),
      createdAt: new Date(),
      updatedAt: new Date(),
      students: course.students || [],
      lessons: course.lessons || [],
      currentStudents: course.students?.length || 0,
    };
    courses.push(newCourse);
    StorageService.set(this.STORAGE_KEY, courses);
    return this.getById(newCourse.id)!;
  }

  /**
   * Met à jour un cours
   */
  static update(id: string, updates: Partial<Course>): Course | null {
    const courses = this.getAll();
    const index = courses.findIndex((c) => c.id === id);
    
    if (index === -1) return null;

    courses[index] = {
      ...courses[index],
      ...updates,
      id, // Garder l'ID original
      updatedAt: new Date(),
    };
    
    StorageService.set(this.STORAGE_KEY, courses);
    return this.getById(id);
  }

  /**
   * Supprime un cours
   */
  static delete(id: string): boolean {
    const courses = this.getAll();
    const filtered = courses.filter((c) => c.id !== id);
    
    if (filtered.length === courses.length) return false;
    
    StorageService.set(this.STORAGE_KEY, filtered);
    return true;
  }

  /**
   * Récupère les cours d'un professeur
   */
  static getByTeacherId(teacherId: string): Course[] {
    const courses = this.getAll();
    return courses.filter((c) => c.teacherId === teacherId);
  }

  /**
   * Récupère les cours d'un instrument
   */
  static getByInstrumentId(instrumentId: string): Course[] {
    const courses = this.getAll();
    return courses.filter((c) => c.instrumentId === instrumentId);
  }

  /**
   * Génère les leçons récurrentes pour un cours
   */
  static generateLessons(courseId: string): {
    success: boolean;
    generatedCount: number;
    errors: string[];
  } {
    try {
      const lessons = RecurrenceService.generateLessonsFromCourse(courseId);
      return {
        success: true,
        generatedCount: lessons.length,
        errors: [],
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la génération des leçons';
      return {
        success: false,
        generatedCount: 0,
        errors: [errorMessage],
      };
    }
  }

  /**
   * Vérifie si un cours a des leçons non générées
   */
  static hasUngeneratedLessons(courseId: string): boolean {
    return RecurrenceService.hasUngeneratedLessons(courseId);
  }

  /**
   * Met à jour le planning d'un cours (jour et/ou heure)
   */
  static updateSchedule(
    courseId: string,
    schedule: Partial<Course['schedule']>
  ): Course | null {
    const course = this.getById(courseId);
    if (!course) return null;

    const updatedSchedule: Course['schedule'] = {
      ...course.schedule,
      ...schedule,
    };

    return this.update(courseId, { schedule: updatedSchedule });
  }

  /**
   * Change la salle d'un cours
   */
  static updateRoom(courseId: string, roomId: string | undefined): Course | null {
    return this.update(courseId, { roomId });
  }

  /**
   * Change le professeur d'un cours
   */
  static updateTeacher(courseId: string, teacherId: string): Course | null {
    const course = this.getById(courseId);
    if (!course) return null;

    // Mettre à jour le professeur
    const updated = this.update(courseId, { teacherId });
    
    // Mettre à jour les leçons existantes si nécessaire
    if (updated) {
      // Import dynamique pour éviter les dépendances circulaires
      import('./lessonService').then(({ LessonService }) => {
        const lessons = LessonService.getByCourseId(courseId);
        lessons.forEach((lesson) => {
          LessonService.update(lesson.id, { teacherId });
        });
      });
    }

    return updated;
  }
}
