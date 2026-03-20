import { Evaluation, ExamSession, ReportCard, GradeLevel, Jury } from '../../../shared/types';
import { StorageService } from '../../../shared/services/storageService';
import { StudentService } from '../../students/services/studentService';
import { TeacherService } from '../../teachers/services/teacherService';
import { CourseService } from '../../planning/services/courseService';
import { RoomService } from '../../rooms/services/roomService';

export class EvaluationService {
  private static readonly STORAGE_KEY = 'evaluations';

  /**
   * Récupère toutes les évaluations
   */
  static getAll(): Evaluation[] {
    const evaluations = StorageService.get<Evaluation[]>(this.STORAGE_KEY) || [];
    return evaluations.map(e => this.enrichEvaluation(e));
  }

  /**
   * Récupère une évaluation par ID
   */
  static getById(id: string): Evaluation | null {
    const evaluations = this.getAll();
    const evaluation = evaluations.find((e) => e.id === id);
    return evaluation ? this.enrichEvaluation(evaluation) : null;
  }

  /**
   * Récupère les évaluations d'un élève
   */
  static getByStudentId(studentId: string): Evaluation[] {
    const evaluations = this.getAll();
    return evaluations.filter((e) => e.studentId === studentId).map(e => this.enrichEvaluation(e));
  }

  /**
   * Récupère les évaluations d'un cours
   */
  static getByCourseId(courseId: string): Evaluation[] {
    const evaluations = this.getAll();
    return evaluations.filter((e) => e.courseId === courseId).map(e => this.enrichEvaluation(e));
  }

  /**
   * Récupère les évaluations d'une session d'examen
   */
  static getByExamSessionId(examSessionId: string): Evaluation[] {
    const evaluations = this.getAll();
    return evaluations.filter((e) => e.examSessionId === examSessionId).map(e => this.enrichEvaluation(e));
  }

  /**
   * Crée une nouvelle évaluation
   */
  static create(evaluationData: Omit<Evaluation, 'id' | 'createdAt' | 'updatedAt' | 'student' | 'course' | 'teacher' | 'examSession' | 'gradeLevel'>): Evaluation {
    const evaluations = this.getAll();
    const student = StudentService.getById(evaluationData.studentId);
    const course = CourseService.getById(evaluationData.courseId);
    const teacher = TeacherService.getById(evaluationData.teacherId);
    
    if (!student) {
      throw new Error('Élève introuvable');
    }
    
    if (!course) {
      throw new Error('Cours introuvable');
    }
    
    if (!teacher) {
      throw new Error('Professeur introuvable');
    }

    const gradeLevel = this.calculateGradeLevel(evaluationData.grade);

    const newEvaluation: Evaluation = {
      ...evaluationData,
      id: Math.random().toString(36).substring(2, 15),
      student,
      course,
      teacher,
      gradeLevel,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    evaluations.push(newEvaluation);
    StorageService.set(this.STORAGE_KEY, evaluations);
    return this.enrichEvaluation(newEvaluation);
  }

  /**
   * Met à jour une évaluation
   */
  static update(id: string, updates: Partial<Evaluation>): Evaluation | null {
    const evaluations = this.getAll();
    const index = evaluations.findIndex((e) => e.id === id);
    
    if (index === -1) return null;

    const updatedEvaluation: Evaluation = {
      ...evaluations[index],
      ...updates,
      id,
      gradeLevel: updates.grade !== undefined ? this.calculateGradeLevel(updates.grade) : evaluations[index].gradeLevel,
      updatedAt: new Date(),
    };

    evaluations[index] = updatedEvaluation;
    StorageService.set(this.STORAGE_KEY, evaluations);
    return this.enrichEvaluation(updatedEvaluation);
  }

  /**
   * Supprime une évaluation
   */
  static delete(id: string): boolean {
    const evaluations = this.getAll();
    const filtered = evaluations.filter((e) => e.id !== id);
    
    if (filtered.length === evaluations.length) return false;
    
    StorageService.set(this.STORAGE_KEY, filtered);
    return true;
  }

  /**
   * Calcule la moyenne d'un élève pour un cours
   */
  static calculateAverage(studentId: string, courseId: string): number {
    const evaluations = this.getByStudentId(studentId).filter(e => e.courseId === courseId);
    if (evaluations.length === 0) return 0;

    const total = evaluations.reduce((sum, e) => {
      const coefficient = e.coefficient || 1;
      return sum + (e.grade * coefficient);
    }, 0);

    const totalCoefficient = evaluations.reduce((sum, e) => sum + (e.coefficient || 1), 0);

    return totalCoefficient > 0 ? total / totalCoefficient : 0;
  }

  /**
   * Calcule le niveau de note
   */
  private static calculateGradeLevel(grade: number): GradeLevel {
    if (grade >= 16) return GradeLevel.EXCELLENT;
    if (grade >= 14) return GradeLevel.VERY_GOOD;
    if (grade >= 12) return GradeLevel.GOOD;
    if (grade >= 10) return GradeLevel.SATISFACTORY;
    return GradeLevel.INSUFFICIENT;
  }

  /**
   * Enrichit une évaluation avec les données complètes
   */
  private static enrichEvaluation(evaluation: Evaluation): Evaluation {
    return {
      ...evaluation,
      student: StudentService.getById(evaluation.studentId) || evaluation.student,
      course: CourseService.getById(evaluation.courseId) || evaluation.course,
      teacher: TeacherService.getById(evaluation.teacherId) || evaluation.teacher,
      examSession: evaluation.examSessionId ? ExamSessionService.getById(evaluation.examSessionId) || undefined : undefined,
    };
  }
}

export class ExamSessionService {
  private static readonly STORAGE_KEY = 'examSessions';

  /**
   * Récupère toutes les sessions d'examen
   */
  static getAll(): ExamSession[] {
    const sessions = StorageService.get<ExamSession[]>(this.STORAGE_KEY) || [];
    return sessions.map(s => this.enrichSession(s));
  }

  /**
   * Récupère une session par ID
   */
  static getById(id: string): ExamSession | null {
    const sessions = this.getAll();
    const session = sessions.find((s) => s.id === id);
    return session ? this.enrichSession(session) : null;
  }

  /**
   * Crée une nouvelle session d'examen
   */
  static create(sessionData: Omit<ExamSession, 'id' | 'createdAt' | 'updatedAt' | 'evaluations' | 'juries' | 'room'>): ExamSession {
    const sessions = this.getAll();
    const room = sessionData.roomId ? RoomService.getById(sessionData.roomId) || undefined : undefined;

    const newSession: ExamSession = {
      ...sessionData,
      id: Math.random().toString(36).substring(2, 15),
      evaluations: [],
      juries: [],
      room,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    sessions.push(newSession);
    StorageService.set(this.STORAGE_KEY, sessions);
    return this.enrichSession(newSession);
  }

  /**
   * Met à jour une session d'examen
   */
  static update(id: string, updates: Partial<ExamSession>): ExamSession | null {
    const sessions = this.getAll();
    const index = sessions.findIndex((s) => s.id === id);
    
    if (index === -1) return null;

    const updatedSession: ExamSession = {
      ...sessions[index],
      ...updates,
      id,
      updatedAt: new Date(),
    };

    sessions[index] = updatedSession;
    StorageService.set(this.STORAGE_KEY, sessions);
    return this.enrichSession(updatedSession);
  }

  /**
   * Supprime une session d'examen
   */
  static delete(id: string): boolean {
    const sessions = this.getAll();
    const filtered = sessions.filter((s) => s.id !== id);
    
    if (filtered.length === sessions.length) return false;
    
    StorageService.set(this.STORAGE_KEY, filtered);
    return true;
  }

  /**
   * Ajoute un membre au jury
   */
  static addJuryMember(sessionId: string, juryData: Omit<Jury, 'id' | 'examSessionId' | 'teacher'>): Jury {
    const session = this.getById(sessionId);
    if (!session) {
      throw new Error('Session d\'examen introuvable');
    }

    const teacher = TeacherService.getById(juryData.teacherId);
    if (!teacher) {
      throw new Error('Professeur introuvable');
    }

    const newJury: Jury = {
      ...juryData,
      id: Math.random().toString(36).substring(2, 15),
      examSessionId: sessionId,
      teacher,
    };

    session.juries.push(newJury);
    this.update(sessionId, { juries: session.juries });
    
    return newJury;
  }

  /**
   * Enrichit une session avec les données complètes
   */
  private static enrichSession(session: ExamSession): ExamSession {
    return {
      ...session,
      evaluations: EvaluationService.getByExamSessionId(session.id),
      juries: session.juries.map(j => ({
        ...j,
        teacher: TeacherService.getById(j.teacherId) || j.teacher,
      })),
      room: session.roomId ? RoomService.getById(session.roomId) || undefined : undefined,
    };
  }
}


