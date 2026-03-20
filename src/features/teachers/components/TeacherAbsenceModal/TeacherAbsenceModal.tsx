import { useState, useEffect } from 'react';
import { Absence, Teacher } from '../../../../shared/types';
import { AbsenceService } from '../../../planning/services/absenceService';
import { Modal } from '../../../../shared/components/Modal';
import { Button } from '../../../../shared/components/Button';
import AbsenceForm from '../../../planning/components/AbsenceForm/AbsenceForm';
import AbsenceList from '../../../planning/components/AbsenceList';
import { FilterBar } from '../../../../shared/components/FilterBar';
import { FilterSelect } from '../../../../shared/components/FilterSelect';
import { useToast } from '../../../../shared/components/Toast';
import { StorageService } from '../../../../shared/services/storageService';
import { useAuthStore } from '../../../../shared/store/authStore';

export interface TeacherAbsenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTeacherId?: string;
}


export default function TeacherAbsenceModal({
  isOpen,
  onClose,
  selectedTeacherId,
}: TeacherAbsenceModalProps) {
  const toast = useToast();
  const { user } = useAuthStore();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAbsence, setEditingAbsence] = useState<Absence | null>(null);
  const [selectedAbsenceTeacherId, setSelectedAbsenceTeacherId] = useState<string | undefined>(selectedTeacherId);
  const [filterTeacherId, setFilterTeacherId] = useState<string>(selectedTeacherId || 'all');
  const [teachers, setTeachers] = useState<Teacher[]>([]);

  // Charger les professeurs
  useEffect(() => {
    const allTeachers = StorageService.get<Teacher[]>('teachers') || [];
    setTeachers(allTeachers);
  }, []);

  // Mettre à jour le filtre de professeur quand selectedTeacherId change
  useEffect(() => {
    if (selectedTeacherId) {
      setFilterTeacherId(selectedTeacherId);
    }
  }, [selectedTeacherId]);

  const handleCreateAbsence = () => {
    setEditingAbsence(null);
    setSelectedAbsenceTeacherId(selectedTeacherId);
    setIsFormOpen(true);
  };

  const handleEditAbsence = (absence: Absence) => {
    setEditingAbsence(absence);
    setSelectedAbsenceTeacherId(absence.userId);
    setIsFormOpen(true);
  };

  const handleAbsenceSuccess = () => {
    setIsFormOpen(false);
    setEditingAbsence(null);
    toast.success(editingAbsence ? 'Absence modifiée avec succès' : 'Absence créée avec succès');
  };

  const handleApproveAbsence = (absence: Absence) => {
    try {
      if (user) {
        AbsenceService.approve(absence.id, user.id);
        toast.success('Absence approuvée');
      }
    } catch (error) {
      toast.error('Erreur lors de l\'approbation');
    }
  };

  const handleRejectAbsence = (absence: Absence) => {
    try {
      if (user) {
        AbsenceService.reject(absence.id, user.id);
        toast.success('Absence refusée');
      }
    } catch (error) {
      toast.error('Erreur lors du refus');
    }
  };

  const teacherOptions = [
    { value: 'all', label: 'Tous les professeurs' },
    ...teachers.map((teacher) => ({
      value: teacher.id,
      label: `${teacher.firstName} ${teacher.lastName}`,
    })),
  ];

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Gestion des absences des professeurs"
        size="xl"
      >
        <div className="space-y-6">
          {/* Filtres */}
          <FilterBar>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">Professeur:</label>
              <FilterSelect
                value={filterTeacherId}
                onChange={(value) => setFilterTeacherId(value as string)}
                options={teacherOptions}
              />
            </div>
          </FilterBar>

          {/* Bouton d'ajout */}
          <div className="flex justify-end">
            <Button
              variant="primary"
              icon="fa-plus"
              onClick={handleCreateAbsence}
            >
              Déclarer une absence
            </Button>
          </div>

          {/* Liste des absences */}
          <AbsenceList
            userId={filterTeacherId !== 'all' ? filterTeacherId : undefined}
            onEdit={handleEditAbsence}
            onApprove={handleApproveAbsence}
            onReject={handleRejectAbsence}
          />
        </div>
      </Modal>

      {/* Modale de formulaire d'absence */}
      {selectedAbsenceTeacherId && (
        <AbsenceForm
          isOpen={isFormOpen}
          onClose={() => {
            setIsFormOpen(false);
            setEditingAbsence(null);
          }}
          userId={selectedAbsenceTeacherId}
          absence={editingAbsence || undefined}
          onSuccess={handleAbsenceSuccess}
        />
      )}
    </>
  );
}

