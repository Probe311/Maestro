import { Enrollment, EnrollmentStatus } from '../../../shared/types';
import { EnrollmentService } from './enrollmentService';

export interface EnrollmentStatistics {
  total: number;
  byStatus: Record<EnrollmentStatus, number>;
  byAcademicYear: Record<string, number>;
  totalRevenue: number;
  averageAmount: number;
  renewalRate: number;
  approvalRate: number;
}

export interface EnrollmentReport {
  period: {
    start: Date;
    end: Date;
  };
  statistics: EnrollmentStatistics;
  trends: {
    enrollments: number[];
    revenue: number[];
  };
  topCourses: Array<{
    courseId: string;
    courseName: string;
    count: number;
  }>;
}

export class StatisticsService {
  /**
   * Calcule les statistiques globales
   */
  static getStatistics(): EnrollmentStatistics {
    const enrollments = EnrollmentService.getAll();
    
    const byStatus: Record<string, number> = {};
    const byAcademicYear: Record<string, number> = {};
    let totalRevenue = 0;
    let totalAmount = 0;

    enrollments.forEach((enrollment) => {
      // Par statut
      byStatus[enrollment.status] = (byStatus[enrollment.status] || 0) + 1;

      // Par année académique
      byAcademicYear[enrollment.academicYear] = 
        (byAcademicYear[enrollment.academicYear] || 0) + 1;

      // Revenus
      if (enrollment.paymentPlan) {
        totalRevenue += enrollment.paymentPlan.totalPaid;
        totalAmount += enrollment.paymentPlan.amount;
      }
    });

    const total = enrollments.length;
    const averageAmount = total > 0 ? totalAmount / total : 0;

    // Taux de renouvellement (inscriptions renouvelées / total)
    const renewed = enrollments.filter(
      (e) => e.status === EnrollmentStatus.RENEWED
    ).length;
    const renewalRate = total > 0 ? (renewed / total) * 100 : 0;

    // Taux d'approbation (approuvées + actives / total)
    const approved = enrollments.filter(
      (e) => e.status === EnrollmentStatus.APPROVED || 
             e.status === EnrollmentStatus.ACTIVE
    ).length;
    const approvalRate = total > 0 ? (approved / total) * 100 : 0;

    return {
      total,
      byStatus: byStatus as Record<EnrollmentStatus, number>,
      byAcademicYear,
      totalRevenue,
      averageAmount,
      renewalRate,
      approvalRate,
    };
  }

  /**
   * Génère un rapport pour une période donnée
   */
  static generateReport(startDate: Date, endDate: Date): EnrollmentReport {
    const enrollments = EnrollmentService.getAll();
    
    // Filtrer par période
    const filtered = enrollments.filter((e) => {
      const enrollmentDate = new Date(e.enrollmentDate);
      return enrollmentDate >= startDate && enrollmentDate <= endDate;
    });

    const statistics = this.getStatistics();
    
    // Tendances (par mois)
    const enrollmentsByMonth: Record<string, number> = {};
    const revenueByMonth: Record<string, number> = {};

    filtered.forEach((enrollment) => {
      const date = new Date(enrollment.enrollmentDate);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      enrollmentsByMonth[monthKey] = (enrollmentsByMonth[monthKey] || 0) + 1;
      
      if (enrollment.paymentPlan) {
        revenueByMonth[monthKey] = 
          (revenueByMonth[monthKey] || 0) + enrollment.paymentPlan.totalPaid;
      }
    });

    // Top cours
    const courseCounts: Record<string, { name: string; count: number }> = {};
    filtered.forEach((enrollment) => {
      enrollment.courses.forEach((courseId) => {
        if (!courseCounts[courseId]) {
          courseCounts[courseId] = { name: courseId, count: 0 };
        }
        courseCounts[courseId].count++;
      });
    });

    const topCourses = Object.entries(courseCounts)
      .map(([courseId, data]) => ({
        courseId,
        courseName: data.name,
        count: data.count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      period: { start: startDate, end: endDate },
      statistics,
      trends: {
        enrollments: Object.values(enrollmentsByMonth),
        revenue: Object.values(revenueByMonth),
      },
      topCourses,
    };
  }

  /**
   * Exporte les statistiques au format CSV
   */
  static exportToCSV(statistics: EnrollmentStatistics): string {
    const lines: string[] = [];
    
    lines.push('Statistiques des inscriptions');
    lines.push(`Total,${statistics.total}`);
    lines.push(`Revenus totaux,${statistics.totalRevenue}€`);
    lines.push(`Montant moyen,${statistics.averageAmount}€`);
    lines.push(`Taux de renouvellement,${statistics.renewalRate.toFixed(2)}%`);
    lines.push(`Taux d'approbation,${statistics.approvalRate.toFixed(2)}%`);
    lines.push('');
    lines.push('Répartition par statut');
    Object.entries(statistics.byStatus).forEach(([status, count]) => {
      lines.push(`${status},${count}`);
    });
    lines.push('');
    lines.push('Répartition par année académique');
    Object.entries(statistics.byAcademicYear).forEach(([year, count]) => {
      lines.push(`${year},${count}`);
    });

    return lines.join('\n');
  }
}

