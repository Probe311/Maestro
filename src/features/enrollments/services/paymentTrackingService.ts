import { Enrollment, PaymentInstallment, PaymentStatus, PaymentMethod } from '../../../shared/types';
import { EnrollmentService } from './enrollmentService';

export interface PaymentTracking {
  enrollmentId: string;
  totalAmount: number;
  totalPaid: number;
  remainingAmount: number;
  paidPercentage: number;
  nextDueDate: Date | null;
  overdueInstallments: PaymentInstallment[];
  upcomingInstallments: PaymentInstallment[];
  paymentHistory: Array<{
    installment: PaymentInstallment;
    paidDate: Date;
    method: PaymentMethod;
  }>;
}

export class PaymentTrackingService {
  /**
   * Récupère le suivi des paiements pour une inscription
   */
  static getPaymentTracking(enrollmentId: string): PaymentTracking | null {
    const enrollment = EnrollmentService.getById(enrollmentId);
    if (!enrollment || !enrollment.paymentPlan) return null;

    const { paymentPlan } = enrollment;
    const now = new Date();
    
    // Calculer les échéances en retard
    const overdueInstallments = paymentPlan.installments.filter((inst) => {
      if (inst.status === PaymentStatus.PAID) return false;
      const dueDate = new Date(inst.dueDate);
      return dueDate < now;
    });

    // Calculer les prochaines échéances
    const upcomingInstallments = paymentPlan.installments
      .filter((inst) => inst.status === PaymentStatus.PENDING)
      .sort((a, b) => {
        const dateA = new Date(a.dueDate);
        const dateB = new Date(b.dueDate);
        return dateA.getTime() - dateB.getTime();
      })
      .slice(0, 3);

    // Prochaine date d'échéance
    const nextDueDate = upcomingInstallments.length > 0
      ? new Date(upcomingInstallments[0].dueDate)
      : null;

    // Historique des paiements
    const paymentHistory = paymentPlan.installments
      .filter((inst) => inst.status === PaymentStatus.PAID && inst.paidDate)
      .map((inst) => ({
        installment: inst,
        paidDate: inst.paidDate!,
        method: inst.method || PaymentMethod.CASH,
      }))
      .sort((a, b) => b.paidDate.getTime() - a.paidDate.getTime());

    // Pourcentage payé
    const paidPercentage = paymentPlan.amount > 0
      ? (paymentPlan.totalPaid / paymentPlan.amount) * 100
      : 0;

    return {
      enrollmentId,
      totalAmount: paymentPlan.amount,
      totalPaid: paymentPlan.totalPaid,
      remainingAmount: paymentPlan.remainingAmount,
      paidPercentage,
      nextDueDate,
      overdueInstallments,
      upcomingInstallments,
      paymentHistory,
    };
  }

  /**
   * Enregistre un paiement
   */
  static recordPayment(
    enrollmentId: string,
    installmentId: string,
    amount: number,
    method: PaymentMethod,
    paidDate?: Date
  ): boolean {
    const enrollment = EnrollmentService.getById(enrollmentId);
    if (!enrollment || !enrollment.paymentPlan) return false;

    const installment = enrollment.paymentPlan.installments.find(
      (inst) => inst.id === installmentId
    );

    if (!installment) return false;

    // Mettre à jour l'échéance
    installment.status = PaymentStatus.PAID;
    installment.paidDate = paidDate || new Date();
    installment.method = method;

    // Mettre à jour le plan de paiement
    const updatedPlan = {
      ...enrollment.paymentPlan,
      totalPaid: enrollment.paymentPlan.totalPaid + amount,
      remainingAmount: Math.max(0, enrollment.paymentPlan.remainingAmount - amount),
      installments: enrollment.paymentPlan.installments.map((inst) =>
        inst.id === installmentId ? installment : inst
      ),
    };

    // Si tous les paiements sont effectués, activer l'inscription
    const allPaid = updatedPlan.installments.every(
      (inst) => inst.status === PaymentStatus.PAID
    );

    EnrollmentService.update(enrollmentId, {
      paymentPlan: updatedPlan,
      ...(allPaid && enrollment.status === 'approved' ? { status: 'active' as any } : {}),
    });

    return true;
  }

  /**
   * Marque une échéance comme en retard
   */
  static markOverdue(enrollmentId: string, installmentId: string): boolean {
    const enrollment = EnrollmentService.getById(enrollmentId);
    if (!enrollment || !enrollment.paymentPlan) return false;

    const installment = enrollment.paymentPlan.installments.find(
      (inst) => inst.id === installmentId
    );

    if (!installment) return false;

    installment.status = PaymentStatus.OVERDUE;

    EnrollmentService.update(enrollmentId, {
      paymentPlan: {
        ...enrollment.paymentPlan,
        installments: enrollment.paymentPlan.installments.map((inst) =>
          inst.id === installmentId ? installment : inst
        ),
      },
    });

    return true;
  }

  /**
   * Vérifie et met à jour les échéances en retard
   */
  static checkAndUpdateOverduePayments(): {
    updated: number;
    enrollments: string[];
  } {
    const enrollments = EnrollmentService.getAll();
    const now = new Date();
    let updated = 0;
    const enrollmentIds: string[] = [];

    enrollments.forEach((enrollment) => {
      if (!enrollment.paymentPlan) return;

      let hasChanges = false;
      const updatedInstallments = enrollment.paymentPlan.installments.map((inst) => {
        if (inst.status === PaymentStatus.PENDING) {
          const dueDate = new Date(inst.dueDate);
          // Considérer en retard si la date d'échéance est passée de plus de 1 jour
          if (dueDate < now && (now.getTime() - dueDate.getTime()) > 24 * 60 * 60 * 1000) {
            hasChanges = true;
            return { ...inst, status: PaymentStatus.OVERDUE };
          }
        }
        return inst;
      });

      if (hasChanges) {
        EnrollmentService.update(enrollment.id, {
          paymentPlan: {
            ...enrollment.paymentPlan,
            installments: updatedInstallments,
          },
        });
        updated++;
        enrollmentIds.push(enrollment.id);
      }
    });

    return { updated, enrollments: enrollmentIds };
  }

  /**
   * Génère un échéancier détaillé
   */
  static generatePaymentSchedule(enrollmentId: string): Array<{
    installment: PaymentInstallment;
    isOverdue: boolean;
    daysUntilDue: number | null;
  }> {
    const enrollment = EnrollmentService.getById(enrollmentId);
    if (!enrollment || !enrollment.paymentPlan) return [];

    const now = new Date();

    return enrollment.paymentPlan.installments.map((inst) => {
      const dueDate = new Date(inst.dueDate);
      const isOverdue = inst.status === PaymentStatus.PENDING && dueDate < now;
      const daysUntilDue = inst.status === PaymentStatus.PENDING
        ? Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        : null;

      return {
        installment: inst,
        isOverdue,
        daysUntilDue,
      };
    });
  }
}

