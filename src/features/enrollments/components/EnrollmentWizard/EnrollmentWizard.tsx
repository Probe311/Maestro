import { useState, useEffect } from 'react';
import { Student, Course, EnrollmentStatus, PaymentType, PaymentStatus, DocumentType, DocumentCategory } from '../../../../shared/types';
import { StudentService } from '../../../students/services/studentService';
import { CourseService } from '../../../planning/services/courseService';
import { DocumentService } from '../../../documents/services/documentService';
import { Button, Scrollbar, FormField, Input, Select } from '../../../../shared/components';
import { Level, StudentStatus } from '../../../../shared/types';

export interface EnrollmentWizardData {
  studentId: string;
  academicYear: string;
  courses: string[];
  paymentPlan: {
    type: PaymentType;
    amount: number;
    installments: Array<{
      id: string;
      amount: number;
      dueDate: Date;
      status: PaymentStatus;
    }>;
    totalPaid: number;
    remainingAmount: number;
  };
  documents: string[];
}

export interface EnrollmentWizardProps {
  studentId?: string;
  onSubmit: (enrollment: EnrollmentWizardData) => void;
  onCancel: () => void;
}

const paymentTypeOptions = [
  { value: PaymentType.FULL, label: 'Paiement unique' },
  { value: PaymentType.MONTHLY, label: 'Mensuel' },
  { value: PaymentType.QUARTERLY, label: 'Trimestriel' },
  { value: PaymentType.SEMESTER, label: 'Semestriel' },
];

const requiredDocuments = [
  { id: 'identity', label: 'Pièce d\'identité', required: true },
  { id: 'residence', label: 'Justificatif de domicile', required: true },
  { id: 'medical', label: 'Certificat médical', required: false },
  { id: 'photo', label: 'Photo d\'identité', required: true },
];

export default function EnrollmentWizard({ studentId, onSubmit, onCancel }: EnrollmentWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [uploadedDocuments, setUploadedDocuments] = useState<Record<string, string>>({});
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [formData, setFormData] = useState({
    // Étape 1 : Informations personnelles
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    street: '',
    city: '',
    postalCode: '',
    country: 'France',
    legalGuardian: '',
    // Étape 2 : Sélection élève/cours
    studentId: studentId || '',
    academicYear: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
    selectedCourses: [] as string[],
    // Étape 3 : Paiement
    paymentType: PaymentType.MONTHLY,
    amount: 0,
  });

  // Charger les données
  useEffect(() => {
    setStudents(StudentService.getAll());
    setCourses(CourseService.getAll());
    if (studentId) {
      const student = StudentService.getById(studentId);
      if (student) {
        setSelectedStudent(student);
        setFormData(prev => ({
          ...prev,
          firstName: student.firstName,
          lastName: student.lastName,
          email: student.email,
          phone: student.phone || '',
          dateOfBirth: student.dateOfBirth ? new Date(student.dateOfBirth).toISOString().split('T')[0] : '',
          street: student.address?.street || '',
          city: student.address?.city || '',
          postalCode: student.address?.postalCode || '',
          country: student.address?.country || 'France',
        }));
      }
    }
  }, [studentId]);

  const totalSteps = 5;

  const calculateAmount = () => {
    const selectedCoursesData = courses.filter((c) => formData.selectedCourses.includes(c.id));
    return selectedCoursesData.reduce((sum, course) => sum + (course.price || 0), 0);
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return !!(formData.firstName && formData.lastName && formData.email && formData.dateOfBirth);
      case 2:
        return !!(formData.studentId && formData.selectedCourses.length > 0);
      case 3:
        return true; // Le paiement est toujours valide
      case 4:
        // Vérifier que les documents requis sont uploadés
        const requiredDocs = requiredDocuments.filter(doc => doc.required);
        return requiredDocs.every(doc => uploadedDocuments[doc.id]);
      case 5:
        return acceptedTerms;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep) && currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCreateOrSelectStudent = async () => {
    // Si un élève existe déjà, on le sélectionne
    if (formData.studentId) {
      const student = StudentService.getById(formData.studentId);
      if (student) {
        setSelectedStudent(student);
        return;
      }
    }

    // Sinon, créer un nouvel élève
    const newStudent = StudentService.create({
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phone: formData.phone || undefined,
      dateOfBirth: new Date(formData.dateOfBirth),
      status: StudentStatus.PENDING,
      currentLevel: Level.BEGINNER,
      enrollmentDate: new Date(),
      address: formData.street || formData.city || formData.postalCode
        ? {
            street: formData.street,
            city: formData.city,
            postalCode: formData.postalCode,
            country: formData.country,
          }
        : undefined,
      role: 'STUDENT' as any,
      password: 'temp123',
      isActive: true,
    });

    setSelectedStudent(newStudent);
    setFormData(prev => ({ ...prev, studentId: newStudent.id }));
  };

  const handleDocumentUpload = async (file: File, documentType: string) => {
    // Simuler l'upload et créer le document
    const document = DocumentService.create({
      title: `${documentType} - ${formData.firstName} ${formData.lastName}`,
      type: DocumentType.ADMINISTRATIVE,
      category: DocumentCategory.STUDENT,
      fileUrl: URL.createObjectURL(file),
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      uploadedBy: 'current-user-id',
      tags: [documentType, 'inscription'],
      accessRights: [],
    });

    setUploadedDocuments(prev => ({ ...prev, [documentType]: document.id }));
  };

  const handleSubmit = async () => {
    if (!acceptedTerms) {
      alert('Veuillez accepter les conditions générales');
      return;
    }

    // Créer ou sélectionner l'élève si nécessaire
    if (!selectedStudent) {
      await handleCreateOrSelectStudent();
    }

    const amount = calculateAmount();
    const installments = generateInstallments(amount, formData.paymentType);

    const enrollment = {
      studentId: selectedStudent?.id || formData.studentId,
      academicYear: formData.academicYear,
      status: EnrollmentStatus.PENDING,
      courses: formData.selectedCourses,
      paymentPlan: {
        type: formData.paymentType,
        amount,
        installments,
        totalPaid: 0,
        remainingAmount: amount,
      },
      documents: Object.values(uploadedDocuments),
    };

    onSubmit(enrollment);
  };

  const generateInstallments = (amount: number, type: PaymentType) => {
    const installments = [];
    const now = new Date();

    switch (type) {
      case PaymentType.FULL:
        installments.push({
          id: Math.random().toString(36).substring(2, 15),
          amount,
          dueDate: new Date(now.getFullYear(), now.getMonth() + 1, 1),
          status: PaymentStatus.PENDING,
        });
        break;
      case PaymentType.MONTHLY:
        for (let i = 0; i < 10; i++) {
          installments.push({
            id: Math.random().toString(36).substring(2, 15),
            amount: Math.round(amount / 10),
            dueDate: new Date(now.getFullYear(), now.getMonth() + i + 1, 1),
            status: PaymentStatus.PENDING,
          });
        }
        break;
      case PaymentType.QUARTERLY:
        for (let i = 0; i < 3; i++) {
          installments.push({
            id: Math.random().toString(36).substring(2, 15),
            amount: Math.round(amount / 3),
            dueDate: new Date(now.getFullYear(), now.getMonth() + i * 3 + 1, 1),
            status: PaymentStatus.PENDING,
          });
        }
        break;
      case PaymentType.SEMESTER:
        for (let i = 0; i < 2; i++) {
          installments.push({
            id: Math.random().toString(36).substring(2, 15),
            amount: Math.round(amount / 2),
            dueDate: new Date(now.getFullYear(), now.getMonth() + i * 6 + 1, 1),
            status: PaymentStatus.PENDING,
          });
        }
        break;
    }

    return installments;
  };

  return (
    <div className="space-y-6">
      {/* Indicateur de progression */}
      <div className="flex items-center justify-between mb-6">
        {[1, 2, 3, 4, 5].map((step) => (
          <div key={step} className="flex items-center flex-1">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                step <= currentStep
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              {step < currentStep ? <i className="fas fa-check" /> : step}
            </div>
            {step < totalSteps && (
              <div
                className={`flex-1 h-1 mx-2 ${
                  step < currentStep ? 'bg-primary-500' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Étape 1 : Informations personnelles */}
      {currentStep === 1 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations personnelles</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Prénom" required>
              <Input
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                placeholder="Prénom"
              />
            </FormField>
            <FormField label="Nom" required>
              <Input
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                placeholder="Nom"
              />
            </FormField>
            <FormField label="Email" required>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="email@example.com"
              />
            </FormField>
            <FormField label="Téléphone">
              <Input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="06 12 34 56 78"
              />
            </FormField>
            <FormField label="Date de naissance" required>
              <Input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
              />
            </FormField>
            <FormField label="Responsable légal (si mineur)">
              <Input
                value={formData.legalGuardian}
                onChange={(e) => setFormData({ ...formData, legalGuardian: e.target.value })}
                placeholder="Nom du responsable"
              />
            </FormField>
          </div>

          <div className="mt-4">
            <h4 className="text-md font-semibold text-gray-900 mb-3">Adresse</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Rue">
                <Input
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  placeholder="Numéro et nom de rue"
                />
              </FormField>
              <FormField label="Ville">
                <Input
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Ville"
                />
              </FormField>
              <FormField label="Code postal">
                <Input
                  value={formData.postalCode}
                  onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                  placeholder="75001"
                />
              </FormField>
              <FormField label="Pays">
                <Input
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  placeholder="France"
                />
              </FormField>
            </div>
          </div>

          {/* Sélection d'un élève existant */}
          <div className="mt-6 pt-6 border-t">
            <h4 className="text-md font-semibold text-gray-900 mb-3">Ou sélectionner un élève existant</h4>
            <Select
              value={formData.studentId}
              onChange={(e) => {
                const student = StudentService.getById(e.target.value);
                if (student) {
                  setSelectedStudent(student);
                  setFormData(prev => ({
                    ...prev,
                    studentId: student.id,
                    firstName: student.firstName,
                    lastName: student.lastName,
                    email: student.email,
                    phone: student.phone || '',
                    dateOfBirth: student.dateOfBirth ? new Date(student.dateOfBirth).toISOString().split('T')[0] : '',
                    street: student.address?.street || '',
                    city: student.address?.city || '',
                    postalCode: student.address?.postalCode || '',
                    country: student.address?.country || 'France',
                  }));
                }
              }}
              options={[
                { value: '', label: 'Sélectionner un élève existant' },
                ...students.map(s => ({ value: s.id, label: `${s.firstName} ${s.lastName} (${s.studentId})` }))
              ]}
            />
          </div>
        </div>
      )}

      {/* Étape 2 : Sélection des cours */}
      {currentStep === 2 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Sélection des cours</h3>
          <div className="mb-4">
            <FormField label="Année académique" required>
              <Input
                type="text"
                value={formData.academicYear}
                onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                placeholder="2024-2025"
              />
            </FormField>
          </div>
          <Scrollbar direction="vertical" className="max-h-96">
            <div className="space-y-2">
            {courses.map((course) => (
              <label
                key={course.id}
                className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                  formData.selectedCourses.includes(course.id)
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-300 hover:bg-gray-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={formData.selectedCourses.includes(course.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFormData({
                        ...formData,
                        selectedCourses: [...formData.selectedCourses, course.id],
                      });
                    } else {
                      setFormData({
                        ...formData,
                        selectedCourses: formData.selectedCourses.filter((id) => id !== course.id),
                      });
                    }
                  }}
                  className="rounded"
                />
                <div className="flex-1">
                  <div className="font-medium">{course.title}</div>
                  <div className="text-sm text-gray-600">
                    {course.instrument.name} • {course.price || 0}€
                  </div>
                </div>
              </label>
            ))}
            </div>
          </Scrollbar>
          {courses.length === 0 && (
            <p className="text-gray-500 text-sm">Aucun cours disponible</p>
          )}
        </div>
      )}

      {/* Étape 3 : Plan de paiement */}
      {currentStep === 3 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Plan de paiement</h3>
          <div className="mb-6">
            <div className="text-sm text-gray-600 mb-2">Montant total</div>
            <div className="text-3xl font-bold text-primary-600">{calculateAmount()}€</div>
          </div>
          <FormField label="Type de paiement" required>
            <Select
              value={formData.paymentType}
              onChange={(e) => setFormData({ ...formData, paymentType: e.target.value as PaymentType })}
              options={paymentTypeOptions.map(opt => ({ value: opt.value, label: opt.label }))}
            />
          </FormField>
          
          {/* Aperçu de l'échéancier */}
          <div className="mt-6 pt-6 border-t">
            <h4 className="text-md font-semibold text-gray-900 mb-3">Aperçu de l'échéancier</h4>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {generateInstallments(calculateAmount(), formData.paymentType).map((installment, idx) => (
                <div key={idx} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                  <div>
                    <div className="font-medium">{installment.amount}€</div>
                    <div className="text-sm text-gray-600">
                      {new Date(installment.dueDate).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                  <span className="text-sm text-gray-500">Échéance {idx + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Étape 4 : Documents */}
      {currentStep === 4 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Documents requis</h3>
          <div className="space-y-4">
            {requiredDocuments.map((doc) => (
              <div key={doc.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <span className="font-medium">{doc.label}</span>
                    {doc.required && <span className="text-error-500 ml-1">*</span>}
                  </div>
                  {uploadedDocuments[doc.id] && (
                    <span className="text-success-600 text-sm">
                      <i className="fas fa-check-circle mr-1" />
                      Uploadé
                    </span>
                  )}
                </div>
                <input
                  type="file"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleDocumentUpload(file, doc.id);
                    }
                  }}
                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                  accept=".pdf,.jpg,.jpeg,.png"
                />
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              <i className="fas fa-info-circle mr-2" />
              Tous les documents requis doivent être uploadés pour finaliser l'inscription.
            </p>
          </div>
        </div>
      )}

      {/* Étape 5 : Confirmation */}
      {currentStep === 5 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Confirmation</h3>
          <div className="bg-gray-50 rounded-lg p-6 space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Élève:</span>
              <span className="font-medium">
                {formData.firstName} {formData.lastName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Email:</span>
              <span className="font-medium">{formData.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Année académique:</span>
              <span className="font-medium">{formData.academicYear}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Cours sélectionnés:</span>
              <span className="font-medium">{formData.selectedCourses.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Montant total:</span>
              <span className="font-medium text-primary-600 text-xl">{calculateAmount()}€</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Type de paiement:</span>
              <span className="font-medium">
                {paymentTypeOptions.find((o) => o.value === formData.paymentType)?.label}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Documents uploadés:</span>
              <span className="font-medium">
                {Object.keys(uploadedDocuments).length} / {requiredDocuments.filter(d => d.required).length}
              </span>
            </div>
          </div>

          <div className="mt-6">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-1 rounded"
              />
              <span className="text-sm text-gray-700">
                J'accepte les conditions générales d'inscription et les termes du contrat. 
                Je confirme que toutes les informations fournies sont exactes.
              </span>
            </label>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-between pt-4 border-t">
        <Button
          type="button"
          variant="secondary"
          onClick={currentStep === 1 ? onCancel : handlePrevious}
        >
          {currentStep === 1 ? 'Annuler' : 'Précédent'}
        </Button>
        {currentStep < totalSteps ? (
          <Button
            type="button"
            variant="primary"
            onClick={handleNext}
            disabled={!validateStep(currentStep)}
          >
            Suivant
          </Button>
        ) : (
          <Button 
            type="button" 
            variant="primary" 
            onClick={handleSubmit}
            disabled={!acceptedTerms}
          >
            Confirmer l'inscription
          </Button>
        )}
      </div>
    </div>
  );
}

