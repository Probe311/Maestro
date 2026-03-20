import { useState, useEffect } from 'react';
import { Student } from '../../../shared/types';
import { StudentService } from '../services/studentService';
import { StudentList } from '../components/StudentList';
import { Modal, Button, LoadingState } from '../../../shared/components';
import StudentViewModal from '../components/StudentViewModal';
import StudentEditModal from '../components/StudentEditModal';
import StudentForm from '../components/StudentForm/StudentForm';

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);

  const loadStudents = () => {
    setIsLoading(true);
    const data = StudentService.getAll();
    setStudents(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleCreate = () => {
    setEditingStudent(null);
    setIsFormOpen(true);
  };

  const handleView = (student: Student) => {
    setViewingStudent(student);
    setIsViewOpen(true);
  };

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setIsFormOpen(true);
  };

  const handleDelete = (student: Student) => {
    setDeletingStudent(student);
    setIsDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (deletingStudent) {
      StudentService.delete(deletingStudent.id);
      setIsDeleteConfirmOpen(false);
      setDeletingStudent(null);
      loadStudents();
    }
  };

  const handleFormSubmit = () => {
    setIsFormOpen(false);
    setEditingStudent(null);
    loadStudents();
  };

  const handleFormCancel = () => {
    setIsFormOpen(false);
    setEditingStudent(null);
  };

  if (isLoading) {
    return <LoadingState text="Chargement des élèves..." size="md" />;
  }

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Gestion des Élèves</h1>
            <p className="text-gray-600 text-lg">
              Gérez tous les élèves du conservatoire
            </p>
          </div>
          <Button variant="primary" icon="fa-plus" onClick={handleCreate}>
            Ajouter un élève
          </Button>
        </div>
      </div>

      <StudentList students={students} onRefresh={loadStudents} onView={handleView} onEdit={handleEdit} onDelete={handleDelete} />

      {/* Modal de visualisation avec onglets */}
      <StudentViewModal
        isOpen={isViewOpen}
        onClose={() => {
          setIsViewOpen(false);
          setViewingStudent(null);
        }}
        student={viewingStudent}
      />

      {/* Modal de confirmation de suppression */}
      <Modal
        isOpen={isDeleteConfirmOpen}
        onClose={() => {
          setIsDeleteConfirmOpen(false);
          setDeletingStudent(null);
        }}
        title="Confirmer la suppression"
        size="md"
      >
        {deletingStudent && (
          <div className="space-y-4">
            <p className="text-gray-700">
              Êtes-vous sûr de vouloir supprimer l'élève <strong>{deletingStudent.firstName} {deletingStudent.lastName}</strong> ?
            </p>
            <p className="text-sm text-gray-500">
              Cette action est irréversible.
            </p>
            <div className="flex gap-3 justify-end mt-6">
              <Button
                variant="outline"
                onClick={() => {
                  setIsDeleteConfirmOpen(false);
                  setDeletingStudent(null);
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
      {editingStudent ? (
        <StudentEditModal
          isOpen={isFormOpen}
          onClose={handleFormCancel}
          onSubmit={handleFormSubmit}
          student={editingStudent}
        />
      ) : (
        <Modal
          isOpen={isFormOpen}
          onClose={handleFormCancel}
          title="Nouvel élève"
          size="xl"
        >
          <StudentForm
            student={null}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
          />
        </Modal>
      )}
    </div>
  );
}

