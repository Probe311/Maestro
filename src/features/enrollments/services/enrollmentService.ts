import { Enrollment, EnrollmentStatus, PaymentType, PaymentStatus } from '../../../shared/types';
import { StorageService } from '../../../shared/services/storageService';

export class EnrollmentService {
  private static readonly STORAGE_KEY = 'enrollments';

  /**
   * Récupère toutes les inscriptions
   */
  static getAll(): Enrollment[] {
    return StorageService.get<Enrollment[]>(this.STORAGE_KEY) || [];
  }

  /**
   * Récupère une inscription par ID
   */
  static getById(id: string): Enrollment | null {
    const enrollments = this.getAll();
    return enrollments.find((e) => e.id === id) || null;
  }

  /**
   * Récupère les inscriptions d'un élève
   */
  static getByStudentId(studentId: string): Enrollment[] {
    const enrollments = this.getAll();
    return enrollments.filter((e) => e.studentId === studentId);
  }

  /**
   * Crée une nouvelle inscription
   */
  static create(enrollment: Omit<Enrollment, 'id' | 'createdAt' | 'updatedAt'>): Enrollment {
    const enrollments = this.getAll();
    const newEnrollment: Enrollment = {
      ...enrollment,
      id: Math.random().toString(36).substring(2, 15),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    enrollments.push(newEnrollment);
    StorageService.set(this.STORAGE_KEY, enrollments);
    return newEnrollment;
  }

  /**
   * Met à jour une inscription
   */
  static update(id: string, updates: Partial<Enrollment>): Enrollment | null {
    const enrollments = this.getAll();
    const index = enrollments.findIndex((e) => e.id === id);
    
    if (index === -1) return null;

    enrollments[index] = {
      ...enrollments[index],
      ...updates,
      id, // Garder l'ID original
      updatedAt: new Date(),
    };
    
    StorageService.set(this.STORAGE_KEY, enrollments);
    return enrollments[index];
  }

  /**
   * Supprime une inscription
   */
  static delete(id: string): boolean {
    const enrollments = this.getAll();
    const filtered = enrollments.filter((e) => e.id !== id);
    
    if (filtered.length === enrollments.length) return false;
    
    StorageService.set(this.STORAGE_KEY, filtered);
    return true;
  }

  /**
   * Met une inscription en révision
   */
  static setInReview(id: string): boolean {
    const enrollment = this.getById(id);
    if (!enrollment) return false;
    
    // Transition autorisée : En attente → En révision
    if (enrollment.status === EnrollmentStatus.PENDING) {
      return this.update(id, { status: EnrollmentStatus.IN_REVIEW }) !== null;
    }
    return false;
  }

  /**
   * Approuve une inscription
   */
  static approve(id: string): boolean {
    const enrollment = this.getById(id);
    if (!enrollment) return false;
    
    // Transitions autorisées : En révision → Approuvée, En attente → Approuvée
    if (enrollment.status === EnrollmentStatus.IN_REVIEW || 
        enrollment.status === EnrollmentStatus.PENDING) {
      return this.update(id, { status: EnrollmentStatus.APPROVED }) !== null;
    }
    return false;
  }

  /**
   * Active une inscription (après paiement)
   */
  static activate(id: string): boolean {
    const enrollment = this.getById(id);
    if (!enrollment) return false;
    
    // Transition autorisée : Approuvée → Active
    if (enrollment.status === EnrollmentStatus.APPROVED) {
      return this.update(id, { status: EnrollmentStatus.ACTIVE }) !== null;
    }
    return false;
  }

  /**
   * Refuse une inscription
   */
  static reject(id: string, reason?: string): boolean {
    const enrollment = this.getById(id);
    if (!enrollment) return false;
    
    // Transition autorisée depuis n'importe quel statut
    return this.update(id, {
      status: EnrollmentStatus.CANCELLED,
      notes: reason,
    }) !== null;
  }

  /**
   * Annule une inscription
   */
  static cancel(id: string, reason?: string): boolean {
    const enrollment = this.getById(id);
    if (!enrollment) return false;
    
    // Transition autorisée depuis n'importe quel statut
    return this.update(id, {
      status: EnrollmentStatus.CANCELLED,
      notes: reason,
    }) !== null;
  }

  /**
   * Vérifie si une transition de statut est autorisée
   */
  static canTransition(from: EnrollmentStatus, to: EnrollmentStatus): boolean {
    const allowedTransitions: Record<EnrollmentStatus, EnrollmentStatus[]> = {
      [EnrollmentStatus.PENDING]: [
        EnrollmentStatus.IN_REVIEW,
        EnrollmentStatus.APPROVED,
        EnrollmentStatus.CANCELLED,
      ],
      [EnrollmentStatus.IN_REVIEW]: [
        EnrollmentStatus.APPROVED,
        EnrollmentStatus.CANCELLED,
      ],
      [EnrollmentStatus.APPROVED]: [
        EnrollmentStatus.ACTIVE,
        EnrollmentStatus.CANCELLED,
      ],
      [EnrollmentStatus.ACTIVE]: [
        EnrollmentStatus.RENEWED,
        EnrollmentStatus.EXPIRED,
        EnrollmentStatus.CANCELLED,
      ],
      [EnrollmentStatus.RENEWED]: [EnrollmentStatus.CANCELLED],
      [EnrollmentStatus.CANCELLED]: [],
      [EnrollmentStatus.EXPIRED]: [EnrollmentStatus.CANCELLED],
    };

    return allowedTransitions[from]?.includes(to) || false;
  }

  /**
   * Renouvelle une inscription
   */
  static renew(id: string, newAcademicYear: string): boolean {
    const enrollment = this.getById(id);
    if (!enrollment) return false;

    // Créer une nouvelle inscription pour la nouvelle année
    const newEnrollment = this.create({
      studentId: enrollment.studentId,
      student: enrollment.student,
      academicYear: newAcademicYear,
      enrollmentDate: new Date(),
      status: EnrollmentStatus.RENEWED,
      courses: enrollment.courses,
      paymentPlan: enrollment.paymentPlan,
      documents: enrollment.documents,
    });

    // Marquer l'ancienne comme renouvelée
    this.update(id, { status: EnrollmentStatus.RENEWED });

    return newEnrollment !== null;
  }

  /**
   * Recherche des inscriptions
   */
  static search(query: string): Enrollment[] {
    const enrollments = this.getAll();
    const lowerQuery = query.toLowerCase();
    
    return enrollments.filter(
      (enrollment) =>
        enrollment.student.firstName.toLowerCase().includes(lowerQuery) ||
        enrollment.student.lastName.toLowerCase().includes(lowerQuery) ||
        enrollment.student.email.toLowerCase().includes(lowerQuery) ||
        enrollment.academicYear.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Filtre par statut
   */
  static filterByStatus(status: EnrollmentStatus): Enrollment[] {
    const enrollments = this.getAll();
    return enrollments.filter((e) => e.status === status);
  }

  /**
   * Filtre par année académique
   */
  static filterByAcademicYear(year: string): Enrollment[] {
    const enrollments = this.getAll();
    return enrollments.filter((e) => e.academicYear === year);
  }
}

