import { useState, useEffect } from 'react';
import { Enrollment } from '../../../shared/types';
import { EnrollmentService } from '../services/enrollmentService';
import { EnrollmentList } from '../components/EnrollmentList';
import { Button } from '../../../shared/components/Button';
import { Modal } from '../../../shared/components/Modal';
import EnrollmentWizard, { EnrollmentWizardData } from '../components/EnrollmentWizard/EnrollmentWizard';
import { StudentService } from '../../students/services/studentService';

export default function EnrollmentsPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  const loadEnrollments = () => {
    setIsLoading(true);
    const data = EnrollmentService.getAll();
    setEnrollments(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadEnrollments();
  }, []);

  const handleCreate = () => {
    setIsWizardOpen(true);
  };

  const handleWizardSubmit = (enrollmentData: EnrollmentWizardData) => {
    // Récupérer l'élève
    const student = StudentService.getById(enrollmentData.studentId);
    
    if (!student) {
      alert('Élève introuvable');
      return;
    }

    EnrollmentService.create({
      ...enrollmentData,
      student,
    });

    setIsWizardOpen(false);
    loadEnrollments();
  };

  const handleWizardCancel = () => {
    setIsWizardOpen(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <i className="fas fa-spinner fa-spin text-primary-500 text-4xl" />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Inscriptions</h1>
            <p className="text-gray-600 text-lg">
              Gérez les inscriptions et renouvellements
            </p>
          </div>
          <Button variant="primary" icon="fa-plus" onClick={handleCreate}>
            Nouvelle inscription
          </Button>
        </div>
      </div>

      <EnrollmentList enrollments={enrollments} onRefresh={loadEnrollments} />

      {/* Modal wizard */}
      <Modal
        isOpen={isWizardOpen}
        onClose={handleWizardCancel}
        title="Nouvelle inscription"
        size="xl"
      >
        <EnrollmentWizard
          onSubmit={handleWizardSubmit}
          onCancel={handleWizardCancel}
        />
      </Modal>
    </div>
  );
}

