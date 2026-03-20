import { Enrollment, Student, Course } from '../../../shared/types';
import { CourseService } from '../../planning/services/courseService';
import { DocumentService } from '../../documents/services/documentService';
import { EnrollmentService } from './enrollmentService';
import { DocumentType, DocumentCategory } from '../../../shared/types';

export interface ContractData {
  enrollment: Enrollment;
  student: Student;
  courses: Course[];
  contractNumber: string;
  generatedAt: Date;
}

export class ContractService {
  /**
   * Génère le contenu HTML du contrat
   */
  static generateContractHTML(data: ContractData): string {
    const { enrollment, student, courses, contractNumber, generatedAt } = data;
    
    const coursesList = courses.map((course, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${course.title}</td>
        <td>${course.instrument.name}</td>
        <td>${course.price || 0}€</td>
      </tr>
    `).join('');

    const totalAmount = courses.reduce((sum, course) => sum + (course.price || 0), 0);

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Contrat d'inscription - ${contractNumber}</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      margin: 40px;
      line-height: 1.6;
    }
    .header {
      text-align: center;
      border-bottom: 2px solid #333;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .section {
      margin: 20px 0;
    }
    .section-title {
      font-weight: bold;
      font-size: 16px;
      margin-bottom: 10px;
      border-bottom: 1px solid #ccc;
      padding-bottom: 5px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 15px 0;
    }
    th, td {
      border: 1px solid #ddd;
      padding: 8px;
      text-align: left;
    }
    th {
      background-color: #f2f2f2;
      font-weight: bold;
    }
    .total {
      text-align: right;
      font-weight: bold;
      font-size: 18px;
      margin-top: 15px;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 2px solid #333;
      text-align: center;
      font-size: 12px;
      color: #666;
    }
    .signature {
      margin-top: 50px;
      display: flex;
      justify-content: space-between;
    }
    .signature-box {
      width: 45%;
      border-top: 1px solid #333;
      padding-top: 10px;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>CONTRAT D'INSCRIPTION</h1>
    <p>Conservatoire de Musique</p>
    <p>N° de contrat: ${contractNumber}</p>
  </div>

  <div class="section">
    <div class="section-title">1. INFORMATIONS DE L'ÉLÈVE</div>
    <p><strong>Nom:</strong> ${student.lastName}</p>
    <p><strong>Prénom:</strong> ${student.firstName}</p>
    <p><strong>Date de naissance:</strong> ${new Date(student.dateOfBirth).toLocaleDateString('fr-FR')}</p>
    <p><strong>Email:</strong> ${student.email}</p>
    ${student.phone ? `<p><strong>Téléphone:</strong> ${student.phone}</p>` : ''}
    ${student.address ? `
      <p><strong>Adresse:</strong> ${student.address.street || ''}, ${student.address.postalCode || ''} ${student.address.city || ''}</p>
    ` : ''}
  </div>

  <div class="section">
    <div class="section-title">2. INSCRIPTION</div>
    <p><strong>Année académique:</strong> ${enrollment.academicYear}</p>
    <p><strong>Date d'inscription:</strong> ${new Date(enrollment.enrollmentDate).toLocaleDateString('fr-FR')}</p>
    <p><strong>Statut:</strong> ${enrollment.status}</p>
  </div>

  <div class="section">
    <div class="section-title">3. COURS INSCRITS</div>
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Intitulé du cours</th>
          <th>Instrument</th>
          <th>Prix</th>
        </tr>
      </thead>
      <tbody>
        ${coursesList}
      </tbody>
    </table>
    <div class="total">
      <p>Montant total: ${totalAmount}€</p>
    </div>
  </div>

  <div class="section">
    <div class="section-title">4. PLAN DE PAIEMENT</div>
    <p><strong>Type de paiement:</strong> ${enrollment.paymentPlan.type}</p>
    <p><strong>Montant total:</strong> ${enrollment.paymentPlan.amount}€</p>
    <p><strong>Montant payé:</strong> ${enrollment.paymentPlan.totalPaid}€</p>
    <p><strong>Montant restant:</strong> ${enrollment.paymentPlan.remainingAmount}€</p>
  </div>

  <div class="section">
    <div class="section-title">5. CONDITIONS GÉNÉRALES</div>
    <p>En signant ce contrat, l'élève (ou son représentant légal) s'engage à:</p>
    <ul>
      <li>Respecter le règlement intérieur du conservatoire</li>
      <li>Assister régulièrement aux cours</li>
      <li>Effectuer les paiements selon l'échéancier convenu</li>
      <li>Informer le conservatoire de tout changement de situation</li>
    </ul>
  </div>

  <div class="signature">
    <div class="signature-box">
      <p>L'élève ou son représentant légal</p>
      <br><br>
      <p>Signature:</p>
    </div>
    <div class="signature-box">
      <p>Le conservatoire</p>
      <br><br>
      <p>Signature:</p>
    </div>
  </div>

  <div class="footer">
    <p>Contrat généré le ${generatedAt.toLocaleDateString('fr-FR')} à ${generatedAt.toLocaleTimeString('fr-FR')}</p>
    <p>Ce document a une valeur contractuelle</p>
  </div>
</body>
</html>
    `;
  }

  /**
   * Génère un contrat et le sauvegarde comme document
   */
  static generateAndSaveContract(enrollmentId: string): string | null {
    const enrollment = EnrollmentService.getById(enrollmentId);
    if (!enrollment) return null;

    const courses = enrollment.courses
      .map((courseId) => CourseService.getById(courseId))
      .filter((c): c is Course => c !== null);

    const contractNumber = `CONTRACT-${enrollment.academicYear}-${enrollment.student.studentId}`;
    
    const contractData: ContractData = {
      enrollment,
      student: enrollment.student,
      courses,
      contractNumber,
      generatedAt: new Date(),
    };

    const htmlContent = this.generateContractHTML(contractData);

    // Créer un blob et une URL
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const fileUrl = URL.createObjectURL(blob);

    // Sauvegarder comme document
    const document = DocumentService.create({
      title: `Contrat d'inscription - ${contractNumber}`,
      type: DocumentType.CONTRACT,
      category: DocumentCategory.STUDENT,
      fileUrl,
      fileName: `${contractNumber}.html`,
      fileSize: blob.size,
      mimeType: 'text/html',
      uploadedBy: 'system',
      tags: ['contrat', 'inscription', enrollment.academicYear],
      accessRights: [],
    });

    return document.id;
  }

  /**
   * Télécharge le contrat au format HTML
   */
  static downloadContract(enrollmentId: string): void {
    const enrollment = EnrollmentService.getById(enrollmentId);
    if (!enrollment) return;

    const courses = enrollment.courses
      .map((courseId) => CourseService.getById(courseId))
      .filter((c): c is Course => c !== null);

    const contractNumber = `CONTRACT-${enrollment.academicYear}-${enrollment.student.studentId}`;
    
    const contractData: ContractData = {
      enrollment,
      student: enrollment.student,
      courses,
      contractNumber,
      generatedAt: new Date(),
    };

    const htmlContent = this.generateContractHTML(contractData);

    // Créer un blob et télécharger
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${contractNumber}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

