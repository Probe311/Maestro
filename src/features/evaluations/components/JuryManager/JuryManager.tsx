import { useState, useEffect } from 'react';
import { Jury, JuryRole, Teacher, ExamSession } from '../../../../shared/types';
import { ExamSessionService } from '../../services/evaluationService';
import { TeacherService } from '../../../teachers/services/teacherService';
import { Button, Modal, FormField, Select, Badge } from '../../../../shared/components';
import { useToast } from '../../../../shared/components/Toast';

export interface JuryManagerProps {
  isOpen: boolean;
  onClose: () => void;
  examSessionId: string;
  onSuccess?: () => void;
}

const juryRoleLabels: Record<JuryRole, string> = {
  [JuryRole.PRESIDENT]: 'Président',
  [JuryRole.MEMBER]: 'Membre',
  [JuryRole.OBSERVER]: 'Observateur',
};

const juryRoleOptions = Object.entries(juryRoleLabels).map(([value, label]) => ({
  value,
  label,
}));

export default function JuryManager({
  isOpen,
  onClose,
  examSessionId,
  onSuccess,
}: JuryManagerProps) {
  const toast = useToast();
  const [examSession, setExamSession] = useState<ExamSession | null>(null);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newJuryData, setNewJuryData] = useState({
    teacherId: '',
    role: JuryRole.MEMBER,
    isPresident: false,
  });

  useEffect(() => {
    if (isOpen && examSessionId) {
      loadData();
    }
  }, [isOpen, examSessionId]);

  const loadData = () => {
    const session = ExamSessionService.getById(examSessionId);
    if (!session) {
      toast.error('Session d\'examen introuvable');
      onClose();
      return;
    }

    setExamSession(session);
    const allTeachers = TeacherService.getAll();
    setTeachers(allTeachers);
  };

  const handleAddJury = () => {
    if (!newJuryData.teacherId) {
      toast.error('Veuillez sélectionner un professeur');
      return;
    }

    // Vérifier si le professeur est déjà dans le jury
    if (examSession?.juries.some(j => j.teacherId === newJuryData.teacherId)) {
      toast.error('Ce professeur est déjà membre du jury');
      return;
    }

    // Vérifier qu'il n'y a qu'un seul président
    if (newJuryData.isPresident && examSession?.juries.some(j => j.isPresident)) {
      toast.error('Il ne peut y avoir qu\'un seul président de jury');
      return;
    }

    try {
      ExamSessionService.addJuryMember(examSessionId, {
        teacherId: newJuryData.teacherId,
        role: newJuryData.role,
        isPresident: newJuryData.isPresident,
      });

      toast.success('Membre ajouté au jury');
      setNewJuryData({
        teacherId: '',
        role: JuryRole.MEMBER,
        isPresident: false,
      });
      setIsAdding(false);
      loadData();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de l\'ajout du membre';
      toast.error(errorMessage);
    }
  };

  const handleRemoveJury = (juryId: string) => {
    if (!examSession) return;

    const updatedJuries = examSession.juries.filter(j => j.id !== juryId);
    ExamSessionService.update(examSessionId, { juries: updatedJuries });
    toast.success('Membre retiré du jury');
    loadData();
  };

  const handleUpdateJury = (juryId: string, updates: Partial<Jury>) => {
    if (!examSession) return;

    // Vérifier qu'il n'y a qu'un seul président
    if (updates.isPresident && examSession.juries.some(j => j.id !== juryId && j.isPresident)) {
      toast.error('Il ne peut y avoir qu\'un seul président de jury');
      return;
    }

    const updatedJuries = examSession.juries.map(j =>
      j.id === juryId ? { ...j, ...updates } : j
    );
    ExamSessionService.update(examSessionId, { juries: updatedJuries });
    toast.success('Jury mis à jour');
    loadData();
  };

  if (!examSession) {
    return null;
  }

  const teacherOptions = teachers
    .filter(t => !examSession.juries.some(j => j.teacherId === t.id))
    .map(t => ({
      value: t.id,
      label: `${t.firstName} ${t.lastName}`,
    }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Gestion du jury"
      size="lg"
      footer={
        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Fermer
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Liste des membres du jury */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900">
              Membres du jury ({examSession.juries.length})
            </h3>
            {!isAdding && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAdding(true)}
                icon="fa-plus"
              >
                Ajouter un membre
              </Button>
            )}
          </div>

          {examSession.juries.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <i className="fas fa-users text-4xl mb-4 text-gray-400" />
              <p>Aucun membre dans le jury</p>
            </div>
          ) : (
            <div className="space-y-2">
              {examSession.juries.map((jury) => (
                <div
                  key={jury.id}
                  className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-semibold text-gray-900">
                          {jury.teacher.firstName} {jury.teacher.lastName}
                        </span>
                        {jury.isPresident && (
                          <Badge variant="success" size="sm">
                            Président
                          </Badge>
                        )}
                        <Badge variant="info" size="sm">
                          {juryRoleLabels[jury.role]}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 mt-2">
                        <label className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={jury.isPresident}
                            onChange={(e) =>
                              handleUpdateJury(jury.id, { isPresident: e.target.checked })
                            }
                            className="checkbox"
                          />
                          <span className="text-gray-700">Président</span>
                        </label>
                        <Select
                          value={jury.role}
                          onChange={(value) =>
                            handleUpdateJury(jury.id, { role: value as JuryRole })
                          }
                          options={juryRoleOptions}
                          className="w-40"
                        />
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveJury(jury.id)}
                      icon="fa-trash"
                      className="text-error-600"
                    >
                      Retirer
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Formulaire d'ajout */}
        {isAdding && (
          <div className="bg-primary-50 border-2 border-primary-200 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-3">Ajouter un membre</h4>
            <div className="space-y-4">
              <FormField label="Professeur" required>
                <Select
                  value={newJuryData.teacherId}
                  onChange={(value) =>
                    setNewJuryData(prev => ({ ...prev, teacherId: value }))
                  }
                  options={[
                    { value: '', label: 'Sélectionner un professeur' },
                    ...teacherOptions,
                  ]}
                />
              </FormField>

              <FormField label="Rôle">
                <Select
                  value={newJuryData.role}
                  onChange={(value) =>
                    setNewJuryData(prev => ({ ...prev, role: value as JuryRole }))
                  }
                  options={juryRoleOptions}
                />
              </FormField>

              <FormField label="Président">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={newJuryData.isPresident}
                    onChange={(e) =>
                      setNewJuryData(prev => ({ ...prev, isPresident: e.target.checked }))
                    }
                    className="checkbox"
                  />
                  <span className="text-sm text-gray-700">Président du jury</span>
                </label>
              </FormField>

              <div className="flex gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleAddJury}
                  icon="fa-check"
                >
                  Ajouter
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsAdding(false);
                    setNewJuryData({
                      teacherId: '',
                      role: JuryRole.MEMBER,
                      isPresident: false,
                    });
                  }}
                >
                  Annuler
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

