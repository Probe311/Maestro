import { Student } from '../../../shared/types';
import { STUDENT_STATUS_LABELS, LEVEL_LABELS } from '../../../shared/constants/status';

export class StudentExportService {
  /**
   * Exporte la liste des élèves en CSV
   */
  static exportToCSV(students: Student[]): void {
    const headers = [
      'ID',
      'Numéro élève',
      'Prénom',
      'Nom',
      'Email',
      'Téléphone',
      'Date de naissance',
      'Date d\'inscription',
      'Statut',
      'Niveau',
      'Instruments',
      'Cours',
      'Inscriptions',
    ];

    const rows = students.map((student) => [
      student.id,
      student.studentId,
      student.firstName,
      student.lastName,
      student.email,
      student.phone || '',
      student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString('fr-FR') : '',
      student.enrollmentDate ? new Date(student.enrollmentDate).toLocaleDateString('fr-FR') : '',
      STUDENT_STATUS_LABELS[student.status],
      LEVEL_LABELS[student.currentLevel],
      student.instruments?.map((i) => i.instrument?.name).join('; ') || '',
      student.courses?.length.toString() || '0',
      student.enrollments?.length.toString() || '0',
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `eleves_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Exporte la liste des élèves en format texte simple
   */
  static exportToText(students: Student[]): void {
    const lines = students.map((student) => {
      const instruments = student.instruments?.map((i) => i.instrument?.name).join(', ') || 'Aucun';
      return `${student.studentId} - ${student.firstName} ${student.lastName} (${student.email}) - ${STUDENT_STATUS_LABELS[student.status]} - ${LEVEL_LABELS[student.currentLevel]} - Instruments: ${instruments}`;
    });

    const content = lines.join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `eleves_${new Date().toISOString().split('T')[0]}.txt`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Génère un rapport détaillé pour un élève
   */
  static generateStudentReport(student: Student): string {
    const lines: string[] = [];

    lines.push('='.repeat(60));
    lines.push(`RAPPORT ÉLÈVE - ${student.firstName} ${student.lastName}`);
    lines.push('='.repeat(60));
    lines.push('');

    lines.push('INFORMATIONS PERSONNELLES');
    lines.push('-'.repeat(60));
    lines.push(`Numéro élève: ${student.studentId}`);
    lines.push(`Nom complet: ${student.firstName} ${student.lastName}`);
    lines.push(`Email: ${student.email}`);
    if (student.phone) lines.push(`Téléphone: ${student.phone}`);
    if (student.dateOfBirth) {
      lines.push(`Date de naissance: ${new Date(student.dateOfBirth).toLocaleDateString('fr-FR')}`);
    }
    if (student.address) {
      lines.push(`Adresse: ${student.address.street}, ${student.address.postalCode} ${student.address.city}`);
    }
    lines.push('');

    lines.push('INFORMATIONS ADMINISTRATIVES');
    lines.push('-'.repeat(60));
    lines.push(`Date d'inscription: ${new Date(student.enrollmentDate).toLocaleDateString('fr-FR')}`);
    lines.push(`Statut: ${STUDENT_STATUS_LABELS[student.status]}`);
    lines.push(`Niveau actuel: ${LEVEL_LABELS[student.currentLevel]}`);
    if (student.notes) {
      lines.push(`Notes: ${student.notes}`);
    }
    lines.push('');

    if (student.instruments && student.instruments.length > 0) {
      lines.push('INSTRUMENTS');
      lines.push('-'.repeat(60));
      student.instruments.forEach((inst) => {
        if (inst.instrument) {
          lines.push(`- ${inst.instrument.name} (Assigné le ${new Date(inst.assignedDate).toLocaleDateString('fr-FR')})`);
          if (inst.returnDate) {
            lines.push(`  Retourné le ${new Date(inst.returnDate).toLocaleDateString('fr-FR')}`);
          }
        }
      });
      lines.push('');
    }

    if (student.courses && student.courses.length > 0) {
      lines.push('COURS');
      lines.push('-'.repeat(60));
      student.courses.forEach((course) => {
        lines.push(`- ${course.title} (${course.level || 'N/A'})`);
        if (course.teacher) {
          lines.push(`  Enseignant: ${course.teacher.firstName} ${course.teacher.lastName}`);
        }
      });
      lines.push('');
    }

    if (student.enrollments && student.enrollments.length > 0) {
      lines.push('INSCRIPTIONS');
      lines.push('-'.repeat(60));
      student.enrollments.forEach((enrollment) => {
        lines.push(`- Année ${enrollment.academicYear} (${enrollment.status})`);
      });
      lines.push('');
    }

    if (student.payments && student.payments.length > 0) {
      lines.push('PAIEMENTS');
      lines.push('-'.repeat(60));
      const totalPaid = student.payments
        .filter((p) => p.status === 'paid')
        .reduce((sum, p) => sum + p.amount, 0);
      lines.push(`Total payé: ${totalPaid.toFixed(2)} €`);
      lines.push(`Nombre de paiements: ${student.payments.length}`);
      lines.push('');
    }

    if (student.curriculum) {
      lines.push('CURSUS');
      lines.push('-'.repeat(60));
      lines.push(`Nom: ${student.curriculum.name}`);
      lines.push(`Niveau: ${LEVEL_LABELS[student.curriculum.level]}`);
      lines.push(`Instrument: ${student.curriculum.instrument.name}`);
      if (student.curriculum.description) {
        lines.push(`Description: ${student.curriculum.description}`);
      }
      lines.push('');
    }

    lines.push('='.repeat(60));
    lines.push(`Généré le ${new Date().toLocaleString('fr-FR')}`);
    lines.push('='.repeat(60));

    return lines.join('\n');
  }

  /**
   * Exporte le rapport d'un élève en fichier texte
   */
  static exportStudentReport(student: Student): void {
    const report = this.generateStudentReport(student);
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `rapport_${student.studentId}_${new Date().toISOString().split('T')[0]}.txt`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

