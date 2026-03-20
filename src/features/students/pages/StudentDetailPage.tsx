import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Student } from '../../../shared/types';
import { StudentService } from '../services/studentService';
import { ROUTES } from '../../../shared/constants/routes';
import { Button, Badge, Modal, LoadingState, DetailSection, InfoItem, ConfirmDialog, FormActionsCompact, StatItem, Avatar, FormattedDate } from '../../../shared/components';
import { StudentExportService } from '../services/exportService';
import StudentForm from '../components/StudentForm/StudentForm';
import { STUDENT_STATUS_LABELS, LEVEL_LABELS } from '../../../shared/constants/status';

const statusColors: Record<string, 'success' | 'warning' | 'error' | 'info' | 'gray'> = {
  active: 'success',
  pending: 'warning',
  suspended: 'error',
  graduated: 'info',
  cancelled: 'gray',
};

export default function StudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [student, setStudent] = useState<Student | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    
    if (id) {
      const data = StudentService.getById(id);
      if (isMounted) {
        setStudent(data);
        setIsLoading(false);
      }
    }
    
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleDelete = () => {
    if (student) {
      StudentService.delete(student.id);
      navigate(ROUTES.STUDENTS);
    }
  };

  const handleEditSubmit = () => {
    setIsEditOpen(false);
    if (id) {
      const updated = StudentService.getById(id);
      setStudent(updated);
    }
  };

  if (isLoading) {
    return <LoadingState text="Chargement de l'élève..." size="md" />;
  }

  if (!student) {
    return (
      <div className="text-center py-12">
        <i className="fas fa-exclamation-triangle text-gray-300 text-6xl mb-4" />
        <p className="text-gray-600 text-lg mb-4">Élève introuvable</p>
        <Button variant="primary" onClick={() => navigate(ROUTES.STUDENTS)}>
          Retour à la liste
        </Button>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to={ROUTES.STUDENTS}>
              <Button variant="ghost" icon="fa-arrow-left" size="sm">
                Retour
              </Button>
            </Link>
            <div>
              <h1 className="text-4xl font-bold mb-2">{student.firstName} {student.lastName}</h1>
              <p className="text-gray-600 text-lg">{student.studentId}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              icon="fa-file-alt"
              onClick={() => student && StudentExportService.exportStudentReport(student)}
            >
              Exporter rapport
            </Button>
            <Button variant="outline" icon="fa-edit" onClick={() => setIsEditOpen(true)}>
              Modifier
            </Button>
            <Button variant="danger" icon="fa-trash" onClick={() => setIsDeleteConfirmOpen(true)}>
              Supprimer
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informations principales */}
        <div className="lg:col-span-2 space-y-6">
          {/* Informations personnelles */}
          <DetailSection title="Informations personnelles">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InfoItem
                label="Email"
                value={student.email}
                icon="fa-envelope"
              />
              {student.phone && (
                <InfoItem
                  label="Téléphone"
                  value={student.phone}
                  icon="fa-phone"
                />
              )}
              <InfoItem
                label="Date de naissance"
                value={<FormattedDate date={student.dateOfBirth} />}
                icon="fa-birthday-cake"
              />
              <InfoItem
                label="Date d'inscription"
                value={<FormattedDate date={student.enrollmentDate} />}
                icon="fa-calendar"
              />
              {student.address && (
                <InfoItem
                  label="Adresse"
                  value={`${student.address.street}, ${student.address.postalCode} ${student.address.city}`}
                  icon="fa-map-marker-alt"
                  className="md:col-span-2"
                />
              )}
            </div>
          </DetailSection>

          {/* Statut et niveau */}
          <DetailSection title="Statut et niveau">
            <div className="flex items-center gap-6">
              <div>
                <div className="text-sm text-gray-600 mb-2">Statut</div>
                <Badge variant={statusColors[student.status] || 'gray'}>
                  {STUDENT_STATUS_LABELS[student.status]}
                </Badge>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-2">Niveau actuel</div>
                <Badge variant="primary">{LEVEL_LABELS[student.currentLevel]}</Badge>
              </div>
            </div>
          </DetailSection>

          {/* Instruments */}
          <DetailSection title="Instruments">
            {student.instruments && student.instruments.length > 0 ? (
              <div className="space-y-2">
                {student.instruments.map((instrument) => (
                  instrument.instrument && (
                    <div key={instrument.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <i className={`fas ${instrument.instrument.icon} text-primary-500 text-xl`} />
                      <div className="flex-1">
                        <div className="font-medium">{instrument.instrument.name}</div>
                        <div className="text-sm text-gray-600">
                          Assigné le {new Date(instrument.assignedDate).toLocaleDateString('fr-FR')}
                        </div>
                      </div>
                    </div>
                  )
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Aucun instrument assigné</p>
            )}
          </DetailSection>

          {/* Notes */}
          {student.notes && (
            <DetailSection title="Notes administratives">
              <p className="text-gray-700">{student.notes}</p>
            </DetailSection>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Statistiques */}
          <DetailSection title="Statistiques">
            <div className="space-y-4">
              <StatItem
                label="Cours suivis"
                value={student.courses?.length ?? 0}
              />
              <StatItem
                label="Instruments"
                value={student.instruments?.length ?? 0}
              />
              <StatItem
                label="Inscriptions"
                value={student.enrollments?.length ?? 0}
              />
            </div>
          </DetailSection>
        </div>
      </div>

      {/* Modal d'édition */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Modifier l'élève"
        size="xl"
        headerActions={
          <FormActionsCompact
            onCancel={() => setIsEditOpen(false)}
            onSubmit={handleEditSubmit}
            submitLabel="Modifier"
            cancelLabel="Annuler"
          />
        }
      >
        <StudentForm
          student={student}
          onSubmit={handleEditSubmit}
          onCancel={() => setIsEditOpen(false)}
        />
      </Modal>

      {/* Modal de confirmation de suppression */}
      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Supprimer l'élève"
        message={`Êtes-vous sûr de vouloir supprimer l'élève ${student.firstName} ${student.lastName} ?`}
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        variant="danger"
      />
    </div>
  );
}

