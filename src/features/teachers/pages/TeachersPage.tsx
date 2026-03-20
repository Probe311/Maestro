import { useState, useEffect } from 'react';
import { Teacher } from '../../../shared/types';
import { TeacherService } from '../services/teacherService';
import { TeacherList } from '../components/TeacherList';
import { Button, Modal, LoadingState } from '../../../shared/components';
import TeacherForm from '../components/TeacherForm/TeacherForm';
import TeacherEditModal from '../components/TeacherEditModal';
import TeacherAbsenceModal from '../components/TeacherAbsenceModal/TeacherAbsenceModal';

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [deletingTeacher, setDeletingTeacher] = useState<Teacher | null>(null);
  const [isAbsenceModalOpen, setIsAbsenceModalOpen] = useState(false);

  const loadTeachers = () => {
    setIsLoading(true);
    const data = TeacherService.getAll();
    setTeachers(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadTeachers();
  }, []);

  const handleCreate = () => {
    setEditingTeacher(null);
    setIsFormOpen(true);
  };

  const handleEdit = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    setIsFormOpen(true);
  };

  const handleDelete = (teacher: Teacher) => {
    setDeletingTeacher(teacher);
    setIsDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (deletingTeacher) {
      TeacherService.delete(deletingTeacher.id);
      setIsDeleteConfirmOpen(false);
      setDeletingTeacher(null);
      loadTeachers();
    }
  };

  const handleFormSubmit = () => {
    setIsFormOpen(false);
    setEditingTeacher(null);
    loadTeachers();
  };

  const handleFormCancel = () => {
    setIsFormOpen(false);
    setEditingTeacher(null);
  };

  if (isLoading) {
    return <LoadingState text="Chargement des professeurs..." size="md" />;
  }

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center justify-between">
        <div>
            <h1 className="text-4xl font-bold mb-2">Gestion des Professeurs</h1>
            <p className="text-gray-600 text-lg">
            Gérez tous les professeurs du conservatoire
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" icon="fa-calendar-times" onClick={() => setIsAbsenceModalOpen(true)}>
            Gérer les absences
          </Button>
          <Button variant="primary" icon="fa-plus" onClick={handleCreate}>
            Ajouter un professeur
          </Button>
        </div>
        </div>
      </div>

      <TeacherList teachers={teachers} onRefresh={loadTeachers} onEdit={handleEdit} onDelete={handleDelete} />

      {/* Modal de confirmation de suppression */}
      <Modal
        isOpen={isDeleteConfirmOpen}
        onClose={() => {
          setIsDeleteConfirmOpen(false);
          setDeletingTeacher(null);
        }}
        title="Confirmer la suppression"
        size="md"
      >
        {deletingTeacher && (
          <div className="space-y-4">
            <p className="text-gray-700">
              Êtes-vous sûr de vouloir supprimer le professeur <strong>{deletingTeacher.firstName} {deletingTeacher.lastName}</strong> ?
            </p>
            <p className="text-sm text-gray-500">
              Cette action est irréversible.
            </p>
            <div className="flex gap-3 justify-end mt-6">
              <Button
                variant="outline"
                onClick={() => {
                  setIsDeleteConfirmOpen(false);
                  setDeletingTeacher(null);
                }}
              >
                Annuler
              </Button>
              <Button
                variant="danger"
                onClick={confirmDelete}
              >
                Supprimer
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal de création/édition avec onglets */}
      {editingTeacher ? (
        <TeacherEditModal
          isOpen={isFormOpen}
          onClose={handleFormCancel}
          onSubmit={handleFormSubmit}
          teacher={editingTeacher}
        />
      ) : (
        <Modal
          isOpen={isFormOpen}
          onClose={handleFormCancel}
          title="Nouveau professeur"
          size="xl"
        >
          <TeacherForm
            teacher={null}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
          />
        </Modal>
      )}

      {/* Modal de gestion des absences */}
      <TeacherAbsenceModal
        isOpen={isAbsenceModalOpen}
        onClose={() => setIsAbsenceModalOpen(false)}
      />
    </div>
  );
}

