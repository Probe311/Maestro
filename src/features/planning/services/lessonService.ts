import { Lesson, Course, Teacher, Room, Instrument } from '../../../shared/types';
import { StorageService } from '../../../shared/services/storageService';
import { CourseService } from './courseService';

export class LessonService {
  private static readonly STORAGE_KEY = 'lessons';
  
  // Cache pour les entités (évite de recharger à chaque fois)
  private static entityCache: {
    courses?: Course[];
    teachers?: Teacher[];
    rooms?: Room[];
    instruments?: Instrument[];
    cacheTime?: number;
  } = {};
  
  private static readonly CACHE_DURATION = 60000; // 1 minute

  /**
   * Charge les entités avec cache
   */
  private static getEntities() {
    const now = Date.now();
    
    // Vérifier si le cache est valide
    if (
      this.entityCache.cacheTime &&
      now - this.entityCache.cacheTime < this.CACHE_DURATION &&
      this.entityCache.courses &&
      this.entityCache.teachers &&
      this.entityCache.rooms &&
      this.entityCache.instruments
    ) {
      return {
        courses: this.entityCache.courses,
        teachers: this.entityCache.teachers,
        rooms: this.entityCache.rooms,
        instruments: this.entityCache.instruments,
      };
    }

    // Recharger les entités
    const courses = CourseService.getAll();
    const teachers = StorageService.get<Teacher[]>('teachers') || [];
    const rooms = StorageService.get<Room[]>('rooms') || [];
    const instruments = StorageService.get<Instrument[]>('instruments') || [];

    // Mettre à jour le cache
    this.entityCache = {
      courses,
      teachers,
      rooms,
      instruments,
      cacheTime: now,
    };

    return { courses, teachers, rooms, instruments };
  }

  /**
   * Invalide le cache des entités
   */
  static invalidateCache() {
    this.entityCache = {};
  }

  /**
   * Convertit les dates string en objets Date et reconstruit les références
   */
  private static normalizeLessons(lessons: Lesson[]): Lesson[] {
    // Charger les entités avec cache
    const { courses, teachers, rooms, instruments } = this.getEntities();

    return lessons.map((lesson) => {
      // Reconstruire le cours avec toutes ses références
      let course: Course | undefined;
      if (lesson.courseId) {
        const foundCourse = courses.find(c => c.id === lesson.courseId);
        if (foundCourse) {
          // Reconstruire le cours avec ses références complètes
          const courseTeacher = teachers.find(t => t.id === foundCourse.teacherId);
          const courseInstrument = instruments.find(i => i.id === foundCourse.instrumentId);
          const courseRoom = foundCourse.roomId ? rooms.find(r => r.id === foundCourse.roomId) : undefined;

          course = {
            ...foundCourse,
            teacher: courseTeacher || foundCourse.teacher,
            instrument: courseInstrument || foundCourse.instrument,
            room: courseRoom || foundCourse.room,
            startDate: foundCourse.startDate instanceof Date ? foundCourse.startDate : new Date(foundCourse.startDate),
            endDate: foundCourse.endDate instanceof Date ? foundCourse.endDate : new Date(foundCourse.endDate),
            createdAt: foundCourse.createdAt instanceof Date ? foundCourse.createdAt : new Date(foundCourse.createdAt),
            updatedAt: foundCourse.updatedAt instanceof Date ? foundCourse.updatedAt : new Date(foundCourse.updatedAt),
          };
        }
      }

      // Reconstruire le professeur
      const teacher = lesson.teacherId
        ? teachers.find(t => t.id === lesson.teacherId) || lesson.teacher
        : lesson.teacher;

      // Reconstruire la salle
      const room = lesson.roomId
        ? rooms.find(r => r.id === lesson.roomId) || lesson.room
        : lesson.room;

      return {
        ...lesson,
        date: lesson.date instanceof Date ? lesson.date : new Date(lesson.date),
        createdAt: lesson.createdAt instanceof Date ? lesson.createdAt : new Date(lesson.createdAt),
        updatedAt: lesson.updatedAt instanceof Date ? lesson.updatedAt : new Date(lesson.updatedAt),
        course: course || lesson.course,
        teacher: teacher,
        room: room,
      };
    });
  }

  /**
   * Récupère toutes les leçons
   */
  static getAll(): Lesson[] {
    const lessons = StorageService.get<Lesson[]>(this.STORAGE_KEY) || [];
    return this.normalizeLessons(lessons);
  }

  /**
   * Récupère une leçon par ID (optimisé - ne charge pas toutes les leçons)
   */
  static getById(id: string): Lesson | null {
    const rawLessons = StorageService.get<Lesson[]>(this.STORAGE_KEY) || [];
    const rawLesson = rawLessons.find((l) => l.id === id);
    if (!rawLesson) return null;
    return this.normalizeLessons([rawLesson])[0];
  }

  /**
   * Récupère les leçons d'un cours
   */
  static getByCourseId(courseId: string): Lesson[] {
    const lessons = this.getAll();
    return lessons.filter((l) => l.courseId === courseId);
  }

  /**
   * Récupère les leçons d'un professeur
   */
  static getByTeacherId(teacherId: string): Lesson[] {
    const lessons = this.getAll();
    return lessons.filter((l) => l.teacherId === teacherId);
  }

  /**
   * Récupère les leçons d'un élève
   */
  static getByStudentId(studentId: string): Lesson[] {
    const lessons = this.getAll();
    return lessons.filter((l) =>
      l.students && l.students.some((s) => s.studentId === studentId)
    );
  }

  /**
   * Récupère les leçons pour une période (optimisé - filtre AVANT de normaliser)
   */
  static getByDateRange(startDate: Date, endDate: Date): Lesson[] {
    // Normaliser les dates pour la comparaison
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    // Charger les leçons brutes depuis le storage
    const rawLessons = StorageService.get<Lesson[]>(this.STORAGE_KEY) || [];
    
    // Filtrer par date AVANT de normaliser (gain de performance majeur)
    const filteredLessons = rawLessons.filter((lesson) => {
      const lessonDate = new Date(lesson.date);
      lessonDate.setHours(0, 0, 0, 0);
      return lessonDate >= start && lessonDate <= end;
    });

    // Normaliser uniquement les leçons filtrées
    return this.normalizeLessons(filteredLessons);
  }

  /**
   * Crée une nouvelle leçon
   */
  static create(lesson: Omit<Lesson, 'id' | 'createdAt' | 'updatedAt'>): Lesson {
    // Récupérer le tableau brut du storage (sans normalisation)
    const rawLessons = StorageService.get<Lesson[]>(this.STORAGE_KEY) || [];
    const newLesson: Lesson = {
      ...lesson,
      id: Math.random().toString(36).substring(2, 15),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    rawLessons.push(newLesson);
    StorageService.set(this.STORAGE_KEY, rawLessons);
    // Invalider le cache
    this.invalidateCache();
    // Retourner la version normalisée
    return this.getById(newLesson.id)!;
  }

  /**
   * Met à jour une leçon
   */
  static update(id: string, updates: Partial<Lesson>): Lesson | null {
    // Récupérer le tableau brut du storage (sans normalisation)
    const rawLessons = StorageService.get<Lesson[]>(this.STORAGE_KEY) || [];
    const index = rawLessons.findIndex((l) => l.id === id);
    
    if (index === -1) return null;

    // Mettre à jour la leçon dans le tableau brut
    rawLessons[index] = {
      ...rawLessons[index],
      ...updates,
      id, // Garder l'ID original
      updatedAt: new Date(),
    };
    
    // Sauvegarder le tableau brut
    StorageService.set(this.STORAGE_KEY, rawLessons);
    
    // Invalider le cache
    this.invalidateCache();
    
    // Retourner la version normalisée
    return this.getById(id);
  }

  /**
   * Supprime une leçon
   */
  static delete(id: string): boolean {
    // Récupérer le tableau brut du storage (sans normalisation)
    const rawLessons = StorageService.get<Lesson[]>(this.STORAGE_KEY) || [];
    const filtered = rawLessons.filter((l) => l.id !== id);
    
    if (filtered.length === rawLessons.length) return false;
    
    // Sauvegarder le tableau filtré
    StorageService.set(this.STORAGE_KEY, filtered);
    
    // Invalider le cache
    this.invalidateCache();
    
    return true;
  }
}

