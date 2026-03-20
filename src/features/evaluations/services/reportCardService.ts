import { ReportCard, Evaluation, TeacherComment } from '../../../shared/types';
import { EvaluationService } from './evaluationService';
import { StudentService } from '../../students/services/studentService';
import { StorageService } from '../../../shared/services/storageService';

export class ReportCardService {
  private static readonly STORAGE_KEY = 'reportCards';

  /**
   * Calcule la moyenne d'un élève pour un semestre
   */
  static calculateAverage(studentId: string, academicYear: string, semester: number): number {
    const evaluations = EvaluationService.getByStudentId(studentId);
    
    // Filtrer les évaluations du semestre
    const semesterEvaluations = evaluations.filter(eval => {
      const evalDate = new Date(eval.date);
      const evalMonth = evalDate.getMonth() + 1; // 1-12
      
      // Semestre 1 : septembre (9) à février (2)
      // Semestre 2 : mars (3) à août (8)
      if (semester === 1) {
        return evalMonth >= 9 || evalMonth <= 2;
      } else {
        return evalMonth >= 3 && evalMonth <= 8;
      }
    });

    if (semesterEvaluations.length === 0) return 0;

    const total = semesterEvaluations.reduce((sum, e) => {
      const coefficient = e.coefficient || 1;
      return sum + (e.grade * coefficient);
    }, 0);

    const totalCoefficient = semesterEvaluations.reduce((sum, e) => sum + (e.coefficient || 1), 0);

    return totalCoefficient > 0 ? total / totalCoefficient : 0;
  }

  /**
   * Génère un bulletin pour un élève et un semestre
   */
  static generateReportCard(
    studentId: string,
    academicYear: string,
    semester: number,
    generatedBy: string
  ): ReportCard {
    const student = StudentService.getById(studentId);
    if (!student) {
      throw new Error('Élève introuvable');
    }

    const evaluations = EvaluationService.getByStudentId(studentId);
    
    // Filtrer les évaluations du semestre
    const semesterEvaluations = evaluations.filter(eval => {
      const evalDate = new Date(eval.date);
      const evalMonth = evalDate.getMonth() + 1;
      
      if (semester === 1) {
        return evalMonth >= 9 || evalMonth <= 2;
      } else {
        return evalMonth >= 3 && evalMonth <= 8;
      }
    });

    const averageGrade = this.calculateAverage(studentId, academicYear, semester);

    // Générer les commentaires des professeurs
    const teacherComments: TeacherComment[] = [];
    const coursesWithEvaluations = new Set(semesterEvaluations.map(e => e.courseId));
    
    coursesWithEvaluations.forEach(courseId => {
      const courseEvaluations = semesterEvaluations.filter(e => e.courseId === courseId);
      const course = courseEvaluations[0]?.course;
      const teacher = courseEvaluations[0]?.teacher;
      
      if (course && teacher) {
        // Récupérer le dernier commentaire ou générer un commentaire automatique
        const lastEvaluation = courseEvaluations[courseEvaluations.length - 1];
        if (lastEvaluation?.comment) {
          teacherComments.push({
            teacherId: teacher.id,
            teacher,
            courseId: course.id,
            course,
            comment: lastEvaluation.comment,
            date: new Date(lastEvaluation.date),
          });
        }
      }
    });

    const reportCard: ReportCard = {
      id: Math.random().toString(36).substring(2, 15),
      studentId: student.id,
      student,
      academicYear,
      semester,
      evaluations: semesterEvaluations,
      averageGrade,
      teacherComments,
      generatedAt: new Date(),
      generatedBy,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Sauvegarder le bulletin
    const reportCards = StorageService.get<ReportCard[]>(this.STORAGE_KEY) || [];
    reportCards.push(reportCard);
    StorageService.set(this.STORAGE_KEY, reportCards);

    return reportCard;
  }

  /**
   * Récupère tous les bulletins
   */
  static getAll(): ReportCard[] {
    return StorageService.get<ReportCard[]>(this.STORAGE_KEY) || [];
  }

  /**
   * Récupère un bulletin par ID
   */
  static getById(id: string): ReportCard | null {
    const reportCards = this.getAll();
    return reportCards.find(rc => rc.id === id) || null;
  }

  /**
   * Récupère les bulletins d'un élève
   */
  static getByStudentId(studentId: string): ReportCard[] {
    const reportCards = this.getAll();
    return reportCards.filter(rc => rc.studentId === studentId);
  }

  /**
   * Génère un PDF du bulletin (simulation - à implémenter avec une bibliothèque PDF)
   */
  static generatePDF(reportCardId: string): string {
    const reportCard = this.getById(reportCardId);
    if (!reportCard) {
      throw new Error('Bulletin introuvable');
    }

    // Pour l'instant, on génère un HTML qui peut être imprimé
    // Dans une vraie implémentation, on utiliserait une bibliothèque comme jsPDF ou pdfkit
    const html = this.generateHTML(reportCard);
    return html;
  }

  /**
   * Génère le HTML du bulletin pour impression/PDF
   */
  private static generateHTML(reportCard: ReportCard): string {
    const { student, academicYear, semester, evaluations, averageGrade, teacherComments } = reportCard;
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Bulletin - ${student.firstName} ${student.lastName}</title>
        <style>
          @media print {
            @page {
              size: A4;
              margin: 2cm;
            }
          }
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 3px solid #333;
            padding-bottom: 20px;
          }
          .header h1 {
            margin: 0;
            font-size: 24px;
            color: #333;
          }
          .header h2 {
            margin: 10px 0 0 0;
            font-size: 18px;
            color: #666;
          }
          .student-info {
            margin-bottom: 30px;
          }
          .student-info table {
            width: 100%;
            border-collapse: collapse;
          }
          .student-info td {
            padding: 8px;
            border: 1px solid #ddd;
          }
          .student-info td:first-child {
            font-weight: bold;
            background-color: #f5f5f5;
            width: 30%;
          }
          .evaluations {
            margin-bottom: 30px;
          }
          .evaluations table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
          }
          .evaluations th,
          .evaluations td {
            padding: 10px;
            border: 1px solid #ddd;
            text-align: left;
          }
          .evaluations th {
            background-color: #f5f5f5;
            font-weight: bold;
          }
          .average {
            text-align: center;
            font-size: 20px;
            font-weight: bold;
            margin: 20px 0;
            padding: 15px;
            background-color: #e3f2fd;
            border-radius: 5px;
          }
          .comments {
            margin-top: 30px;
          }
          .comment-item {
            margin-bottom: 15px;
            padding: 10px;
            background-color: #f9f9f9;
            border-left: 4px solid #2196F3;
          }
          .comment-teacher {
            font-weight: bold;
            color: #333;
          }
          .comment-course {
            font-style: italic;
            color: #666;
            margin-bottom: 5px;
          }
          .footer {
            margin-top: 40px;
            text-align: center;
            font-size: 12px;
            color: #666;
            border-top: 1px solid #ddd;
            padding-top: 20px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>BULLETIN SCOLAIRE</h1>
          <h2>Conservatoire - ${academicYear} - Semestre ${semester}</h2>
        </div>

        <div class="student-info">
          <table>
            <tr>
              <td>Élève</td>
              <td>${student.firstName} ${student.lastName}</td>
            </tr>
            <tr>
              <td>Numéro élève</td>
              <td>${student.studentId}</td>
            </tr>
            <tr>
              <td>Niveau</td>
              <td>${student.currentLevel}</td>
            </tr>
          </table>
        </div>

        <div class="evaluations">
          <h3>Évaluations</h3>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Cours</th>
                <th>Type</th>
                <th>Note</th>
                <th>Coefficient</th>
              </tr>
            </thead>
            <tbody>
              ${evaluations.map(eval => `
                <tr>
                  <td>${new Date(eval.date).toLocaleDateString('fr-FR')}</td>
                  <td>${eval.course.title}</td>
                  <td>${eval.type}</td>
                  <td>${eval.grade}/20</td>
                  <td>${eval.coefficient || 1}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="average">
          Moyenne générale : ${averageGrade.toFixed(2)}/20
        </div>

        ${teacherComments.length > 0 ? `
          <div class="comments">
            <h3>Commentaires des professeurs</h3>
            ${teacherComments.map(comment => `
              <div class="comment-item">
                <div class="comment-teacher">${comment.teacher.firstName} ${comment.teacher.lastName}</div>
                <div class="comment-course">${comment.course.title}</div>
                <div>${comment.comment}</div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <div class="footer">
          Bulletin généré le ${new Date(reportCard.generatedAt).toLocaleDateString('fr-FR')} à ${new Date(reportCard.generatedAt).toLocaleTimeString('fr-FR')}
        </div>
      </body>
      </html>
    `;

    return html;
  }

  /**
   * Exporte le bulletin en PDF (ouvre une nouvelle fenêtre avec le HTML pour impression)
   */
  static exportToPDF(reportCardId: string): void {
    const html = this.generatePDF(reportCardId);
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      throw new Error('Impossible d\'ouvrir la fenêtre d\'impression');
    }
    printWindow.document.write(html);
    printWindow.document.close();
    
    // Attendre que le contenu soit chargé puis imprimer
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
      }, 250);
    };
  }
}

