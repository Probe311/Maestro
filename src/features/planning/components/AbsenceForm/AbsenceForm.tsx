import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Absence, AbsenceType, AbsenceStatus } from '../../../../shared/types';
import { AbsenceService } from '../../services/absenceService';
import { Modal } from '../../../../shared/components/Modal';
import { FormField } from '../../../../shared/components/FormField';
import { DateInput } from '../../../../shared/components/DateInput';
import { Select } from '../../../../shared/components/Select';
import { Textarea } from '../../../../shared/components/Textarea';
import { Button } from '../../../../shared/components/Button';
import { format } from 'date-fns';
import { useToast } from '../../../../shared/components/Toast';

export interface AbsenceFormProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  absence?: Absence;
  onSuccess?: () => void;
}

interface AbsenceFormData {
  type: AbsenceType;
  startDate: string;
  endDate: string;
  reason: string;
}

const absenceTypeOptions = [
  { value: AbsenceType.SICK, label: 'Maladie' },
  { value: AbsenceType.VACATION, label: 'Vacances' },
  { value: AbsenceType.PERSONAL, label: 'Personnel' },
  { value: AbsenceType.PROFESSIONAL, label: 'Professionnel' },
  { value: AbsenceType.OTHER, label: 'Autre' },
];

export default function AbsenceForm({
  isOpen,
  onClose,
  userId,
  absence,
  onSuccess,
}: AbsenceFormProps) {
  const toast = useToast();
  const [affectedLessonsCount, setAffectedLessonsCount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
    setValue,
  } = useForm<AbsenceFormData>({
    defaultValues: {
      type: AbsenceType.SICK,
      startDate: format(new Date(), 'yyyy-MM-dd'),
      endDate: format(new Date(), 'yyyy-MM-dd'),
      reason: '',
    },
  });

  const startDate = watch('startDate');
  const endDate = watch('endDate');

  // Calculer les leçons affectées quand les dates changent
  useEffect(() => {
    if (startDate && endDate && userId) {
      try {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const affectedLessons = AbsenceService.detectAffectedLessons(userId, start, end);
        setAffectedLessonsCount(affectedLessons.length);
      } catch (error) {
        setAffectedLessonsCount(0);
      }
    } else {
      setAffectedLessonsCount(0);
    }
  }, [startDate, endDate, userId]);

  // Initialiser le formulaire avec les données de l'absence si fournie
  useEffect(() => {
    if (absence && isOpen) {
      setValue('type', absence.type);
      setValue('startDate', format(new Date(absence.startDate), 'yyyy-MM-dd'));
      setValue('endDate', format(new Date(absence.endDate), 'yyyy-MM-dd'));
      setValue('reason', absence.reason);
      setAffectedLessonsCount(absence.lessons.length);
    } else if (isOpen && !absence) {
      reset({
        type: AbsenceType.SICK,
        startDate: format(new Date(), 'yyyy-MM-dd'),
        endDate: format(new Date(), 'yyyy-MM-dd'),
        reason: '',
      });
      setAffectedLessonsCount(0);
    }
  }, [absence, isOpen, setValue, reset]);

  const onSubmit = async (data: AbsenceFormData) => {
    setIsSubmitting(true);
    try {
      const startDateObj = new Date(data.startDate);
      const endDateObj = new Date(data.endDate);

      if (absence) {
        // Mise à jour
        AbsenceService.update(absence.id, {
          type: data.type,
          startDate: startDateObj,
          endDate: endDateObj,
          reason: data.reason,
        });
        toast.success('Absence modifiée avec succès');
      } else {
        // Création
        AbsenceService.create({
          userId,
          type: data.type,
          startDate: startDateObj,
          endDate: endDateObj,
          reason: data.reason,
          status: AbsenceStatus.PENDING,
          lessons: [],
        });
        toast.success('Absence déclarée avec succès');
      }

      onSuccess?.();
      onClose();
      reset();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Une erreur est survenue';
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={absence ? 'Modifier l\'absence' : 'Déclarer une absence'}
      size="md"
      footer={
        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Annuler
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit(onSubmit)}
            disabled={isSubmitting}
            loading={isSubmitting}
          >
            {absence ? 'Modifier' : 'Déclarer'}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          label="Type d'absence"
          required
          error={errors.type?.message}
        >
          <Select
            {...register('type', { required: 'Le type d\'absence est requis' })}
            options={absenceTypeOptions}
            error={errors.type?.message}
          />
        </FormField>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="Date de début"
            required
            error={errors.startDate?.message}
          >
            <DateInput
              value={startDate || ''}
              onChange={(value) => setValue('startDate', value)}
              required
              error={errors.startDate?.message}
            />
          </FormField>

          <FormField
            label="Date de fin"
            required
            error={errors.endDate?.message}
          >
            <DateInput
              value={endDate || ''}
              onChange={(value) => setValue('endDate', value)}
              required
              error={errors.endDate?.message}
            />
          </FormField>
        </div>

        <FormField
          label="Raison"
          required
          error={errors.reason?.message}
          helperText="Décrivez la raison de votre absence"
        >
          <Textarea
            {...register('reason', {
              required: 'La raison est requise',
              minLength: {
                value: 10,
                message: 'La raison doit contenir au moins 10 caractères',
              },
            })}
            rows={4}
            placeholder="Ex: Rendez-vous médical, congé personnel..."
            error={errors.reason?.message}
          />
        </FormField>

        {affectedLessonsCount > 0 && (
          <div className="bg-warning-50 border-2 border-warning-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <i className="fas fa-exclamation-triangle text-warning-600 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-warning-900 mb-1">
                  Leçons affectées
                </p>
                <p className="text-sm text-warning-700">
                  {affectedLessonsCount} leçon{affectedLessonsCount > 1 ? 's' : ''} sera{affectedLessonsCount > 1 ? 'ont' : ''} affectée{affectedLessonsCount > 1 ? 's' : ''} par cette absence.
                </p>
              </div>
            </div>
          </div>
        )}
      </form>
    </Modal>
  );
}

