import { Enrollment, EnrollmentStatus } from '../../../shared/types';
import { EnrollmentService } from './enrollmentService';

export interface RenewalCandidate {
  enrollment: Enrollment;
  eligible: boolean;
  reason?: string;
  newAcademicYear: string;
}

export class RenewalService {
  /**
   * Détecte les inscriptions éligibles au renouvellement
   */
  static getEligibleRenewals(currentYear: string, nextYear: string): RenewalCandidate[] {
    const enrollments = EnrollmentService.getAll();
    const candidates: RenewalCandidate[] = [];

    enrollments.forEach((enrollment) => {
      // Vérifier que l'inscription est active ou approuvée
      const isActive = enrollment.status === EnrollmentStatus.ACTIVE || 
                      enrollment.status === EnrollmentStatus.APPROVED;

      // Vérifier que l'inscription est pour l'année en cours
      const isCurrentYear = enrollment.academicYear === currentYear;

      // Vérifier qu'il n'y a pas déjà un renouvellement pour l'année suivante
      const hasRenewal = enrollments.some(
        (e) => e.studentId === enrollment.studentId && e.academicYear === nextYear
      );

      if (isActive && isCurrentYear && !hasRenewal) {
        candidates.push({
          enrollment,
          eligible: true,
          newAcademicYear: nextYear,
        });
      } else {
        let reason = '';
        if (!isActive) reason = 'Inscription non active';
        if (!isCurrentYear) reason = 'Inscription non pour l\'année en cours';
        if (hasRenewal) reason = 'Renouvellement déjà effectué';

        candidates.push({
          enrollment,
          eligible: false,
          reason,
          newAcademicYear: nextYear,
        });
      }
    });

    return candidates.filter((c) => c.eligible);
  }

  /**
   * Génère automatiquement les propositions de renouvellement
   */
  static generateRenewalProposals(currentYear: string, nextYear: string): Enrollment[] {
    const candidates = this.getEligibleRenewals(currentYear, nextYear);
    const newEnrollments: Enrollment[] = [];

    candidates.forEach((candidate) => {
      const newEnrollment = EnrollmentService.create({
        studentId: candidate.enrollment.studentId,
        student: candidate.enrollment.student,
        academicYear: candidate.newAcademicYear,
        enrollmentDate: new Date(),
        status: EnrollmentStatus.PENDING,
        courses: candidate.enrollment.courses,
        paymentPlan: {
          ...candidate.enrollment.paymentPlan,
          totalPaid: 0,
          remainingAmount: candidate.enrollment.paymentPlan.amount,
          installments: candidate.enrollment.paymentPlan.installments.map((inst) => ({
            ...inst,
            status: 'pending' as any,
            paidDate: undefined,
          })),
        },
        documents: candidate.enrollment.documents,
      });

      newEnrollments.push(newEnrollment);
    });

    return newEnrollments;
  }

  /**
   * Renouvelle une inscription spécifique
   */
  static renewEnrollment(enrollmentId: string, newAcademicYear: string): boolean {
    return EnrollmentService.renew(enrollmentId, newAcademicYear);
  }

  /**
   * Renouvelle plusieurs inscriptions en lot
   */
  static bulkRenew(enrollmentIds: string[], newAcademicYear: string): {
    success: number;
    failed: number;
    errors: string[];
  } {
    let success = 0;
    let failed = 0;
    const errors: string[] = [];

    enrollmentIds.forEach((id) => {
      try {
        if (this.renewEnrollment(id, newAcademicYear)) {
          success++;
        } else {
          failed++;
          errors.push(`Échec du renouvellement pour l'inscription ${id}`);
        }
      } catch (error) {
        failed++;
        errors.push(`Erreur lors du renouvellement de ${id}: ${error}`);
      }
    });

    return { success, failed, errors };
  }

  /**
   * Vérifie si une inscription peut être renouvelée
   */
  static canRenew(enrollmentId: string, newAcademicYear: string): {
    canRenew: boolean;
    reason?: string;
  } {
    const enrollment = EnrollmentService.getById(enrollmentId);
    if (!enrollment) {
      return { canRenew: false, reason: 'Inscription introuvable' };
    }

    // Vérifier le statut
    if (enrollment.status !== EnrollmentStatus.ACTIVE && 
        enrollment.status !== EnrollmentStatus.APPROVED) {
      return { canRenew: false, reason: 'Inscription non active' };
    }

    // Vérifier qu'il n'y a pas déjà un renouvellement
    const existingRenewal = EnrollmentService.getAll().find(
      (e) => e.studentId === enrollment.studentId && e.academicYear === newAcademicYear
    );

    if (existingRenewal) {
      return { canRenew: false, reason: 'Renouvellement déjà existant' };
    }

    return { canRenew: true };
  }
}

