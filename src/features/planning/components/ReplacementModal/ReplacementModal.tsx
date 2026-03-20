import { useState, useEffect, useCallback } from 'react';
import { ReplacementService } from '../../services/replacementService';
import { AbsenceService } from '../../services/absenceService';
import { Absence, Teacher } from '../../../../shared/types';
import { InstrumentService } from '../../../instruments/services/instrumentService';
import { Modal } from '../../../../shared/components/Modal';
import { Button } from '../../../../shared/components/Button';
import { Badge } from '../../../../shared/components/Badge';
import { LoadingSpinner } from '../../../../shared/components/LoadingSpinner';
import { EmptyState } from '../../../../shared/components/EmptyState';
import { useToast } from '../../../../shared/components/Toast';

export interface ReplacementModalProps {
  isOpen: boolean;
  onClose: () => void;
  absenceId: string;
  onSuccess?: () => void;
}

export default function ReplacementModal({
  isOpen,
  onClose,
  absenceId,
  onSuccess,
}: ReplacementModalProps) {
  const toast = useToast();
  const [absence, setAbsence] = useState<Absence | null>(null);
  const [availableTeachers, setAvailableTeachers] = useState<Teacher[]>([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [teacherCapabilities, setTeacherCapabilities] = useState<Record<string, { canReplace: boolean; reasons: string[] }>>({});

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const absenceData = AbsenceService.getById(absenceId);
      if (!absenceData) {
        toast.error('Absence introuvable');
        onClose();
        return;
      }

      setAbsence(absenceData);

      // Charger les remplaçants disponibles
      const replacements = ReplacementService.findAvailableReplacements(absenceId);
      setAvailableTeachers(replacements);

      // Vérifier les capacités de chaque professeur
      const capabilities: Record<string, { canReplace: boolean; reasons: string[] }> = {};
      replacements.forEach((teacher) => {
        capabilities[teacher.id] = ReplacementService.canReplace(teacher.id, absenceId);
      });
      setTeacherCapabilities(capabilities);
    } catch (error) {
      toast.error('Erreur lors du chargement des données');
    } finally {
      setIsLoading(false);
    }
  }, [absenceId, toast, onClose]);

  useEffect(() => {
    if (isOpen && absenceId) {
      loadData();
    }
  }, [isOpen, absenceId, loadData]);

  const handleAssign = async () => {
    if (!selectedTeacherId || !absence) return;

    setIsAssigning(true);
    try {
      const result = ReplacementService.assignReplacement({
        absenceId: absence.id,
        replacementTeacherId: selectedTeacherId,
        lessonIds: [], // Utiliser toutes les leçons affectées
      });

      if (result.success) {
        toast.success(`Remplaçant assigné avec succès (${result.updatedLessons.length} leçon(s) mise(s) à jour)`);
        onSuccess?.();
        onClose();
      } else {
        toast.error(`Erreur: ${result.errors.join(', ')}`);
      }
    } catch (error) {
      toast.error('Erreur lors de l\'assignation du remplaçant');
    } finally {
      setIsAssigning(false);
    }
  };

  const getInstrumentNames = (instrumentIds: string[]): string[] => {
    const instruments = InstrumentService.getAll();
    return instrumentIds.map((id) => {
      const instrument = instruments.find((i) => i.id === id);
      return instrument?.name || id;
    });
  };

  if (!absence) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Sélectionner un remplaçant"
      size="lg"
      footer={
        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isAssigning}
          >
            Annuler
          </Button>
          <Button
            variant="primary"
            onClick={handleAssign}
            disabled={!selectedTeacherId || isAssigning}
            loading={isAssigning}
          >
            Assigner le remplaçant
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner />
        </div>
      ) : availableTeachers.length === 0 ? (
          <EmptyState
            variant="card"
            icon="fa-user-slash"
            title="Aucun remplaçant disponible"
            description="Aucun professeur n'est disponible pour remplacer cette absence. Vérifiez les compétences requises et les disponibilités."
          />
      ) : (
        <div className="space-y-4">
          <div className="bg-info-50 border-2 border-info-200 rounded-xl p-4">
            <p className="text-sm text-info-900">
              <strong>{absence.lessons.length}</strong> leçon{absence.lessons.length > 1 ? 's' : ''} sera{absence.lessons.length > 1 ? 'ont' : ''} affectée{absence.lessons.length > 1 ? 's' : ''} par cette absence.
            </p>
          </div>

          <div className="space-y-3">
            {availableTeachers.map((teacher) => {
              const capability = teacherCapabilities[teacher.id];
              const canReplace = capability?.canReplace ?? false;
              const isSelected = selectedTeacherId === teacher.id;

              return (
                <div
                  key={teacher.id}
                  className={`
                    card p-4 cursor-pointer transition-all duration-200
                    ${isSelected 
                      ? 'border-2 border-primary-500 bg-primary-50/50' 
                      : 'border-2 border-gray-200 hover:border-primary-300 hover:shadow-md'
                    }
                    ${!canReplace ? 'opacity-60 cursor-not-allowed' : ''}
                  `}
                  onClick={() => canReplace && setSelectedTeacherId(teacher.id)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-gray-900">
                          {teacher.firstName} {teacher.lastName}
                        </h3>
                        {isSelected && (
                          <Badge variant="success" size="sm">
                            <i className="fas fa-check mr-1" />
                            Sélectionné
                          </Badge>
                        )}
                        {!canReplace && (
                          <Badge variant="warning" size="sm">
                            Non disponible
                          </Badge>
                        )}
                      </div>

                      {teacher.email && (
                        <p className="text-sm text-gray-600 mb-2">
                          <i className="fas fa-envelope mr-2" />
                          {teacher.email}
                        </p>
                      )}

                      {teacher.instruments && teacher.instruments.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {getInstrumentNames(teacher.instruments).map((instrumentName) => (
                            <Badge key={instrumentName} variant="info" size="sm">
                              {instrumentName}
                            </Badge>
                          ))}
                        </div>
                      )}

                      {capability && !capability.canReplace && capability.reasons.length > 0 && (
                        <div className="mt-2 text-sm text-warning-700">
                          <ul className="list-disc list-inside">
                            {capability.reasons.map((reason, index) => (
                              <li key={index}>{reason}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {isSelected && (
                      <div className="flex-shrink-0">
                        <i className="fas fa-check-circle text-primary-600 text-xl" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Modal>
  );
}

