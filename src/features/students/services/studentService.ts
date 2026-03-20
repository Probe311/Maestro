import { Student } from '../../../shared/types';
import { StorageService } from '../../../shared/services/storageService';

export class StudentService {
  private static readonly STORAGE_KEY = 'students';

  /**
   * Récupère tous les élèves
   */
  static getAll(): Student[] {
    return StorageService.get<Student[]>(this.STORAGE_KEY) || [];
  }

  /**
   * Récupère un élève par ID
   */
  static getById(id: string): Student | null {
    const students = this.getAll();
    return students.find((s) => s.id === id) || null;
  }

  /**
   * Récupère un élève par studentId
   */
  static getByStudentId(studentId: string): Student | null {
    const students = this.getAll();
    return students.find((s) => s.studentId === studentId) || null;
  }

  /**
   * Crée un nouvel élève
   */
  static create(student: Omit<Student, 'id' | 'createdAt' | 'updatedAt' | 'studentId' | 'instruments' | 'enrollments' | 'payments' | 'courses'>): Student {
    const students = this.getAll();
    
    // Générer un studentId unique
    const lastStudent = students[students.length - 1];
    const lastNumber = lastStudent?.studentId 
      ? parseInt(lastStudent.studentId.replace('STU', '')) || 0 
      : 0;
    const studentId = `STU${String(lastNumber + 1).padStart(3, '0')}`;

    const newStudent: Student = {
      ...student,
      id: Math.random().toString(36).substring(2, 15),
      studentId,
      createdAt: new Date(),
      updatedAt: new Date(),
      instruments: [],
      enrollments: [],
      payments: [],
      courses: [],
    };
    
    students.push(newStudent);
    StorageService.set(this.STORAGE_KEY, students);
    return newStudent;
  }

  /**
   * Met à jour un élève
   */
  static update(id: string, updates: Partial<Student>): Student | null {
    const students = this.getAll();
    const index = students.findIndex((s) => s.id === id);
    
    if (index === -1) return null;

    students[index] = {
      ...students[index],
      ...updates,
      id, // Garder l'ID original
      studentId: students[index].studentId, // Garder le studentId
      updatedAt: new Date(),
    };
    
    StorageService.set(this.STORAGE_KEY, students);
    return students[index];
  }

  /**
   * Supprime un élève
   */
  static delete(id: string): boolean {
    const students = this.getAll();
    const filtered = students.filter((s) => s.id !== id);
    
    if (filtered.length === students.length) return false;
    
    StorageService.set(this.STORAGE_KEY, filtered);
    return true;
  }

  /**
   * Recherche des élèves
   */
  static search(query: string): Student[] {
    const students = this.getAll();
    const lowerQuery = query.toLowerCase();
    
    return students.filter(
      (student) =>
        student.firstName.toLowerCase().includes(lowerQuery) ||
        student.lastName.toLowerCase().includes(lowerQuery) ||
        student.email.toLowerCase().includes(lowerQuery) ||
        student.studentId.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Filtre par statut
   */
  static filterByStatus(status: string): Student[] {
    const students = this.getAll();
    return students.filter((s) => s.status === status);
  }

  /**
   * Filtre par niveau
   */
  static filterByLevel(level: string): Student[] {
    const students = this.getAll();
    return students.filter((s) => s.currentLevel === level);
  }
}

