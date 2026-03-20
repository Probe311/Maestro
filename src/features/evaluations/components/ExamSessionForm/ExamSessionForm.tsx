import { useState, useEffect } from 'react';
import { ExamSession, Course, Room } from '../../../../shared/types';
import { ExamSessionService } from '../../services/evaluationService';
import { CourseService } from '../../../planning/services/courseService';
import { RoomService } from '../../../rooms/services/roomService';
import { Modal, Button, FormField, Select, Textarea, FormActions } from '../../../../shared/components';
import { useToast } from '../../../../shared/components/Toast';
import { format } from 'date-fns';

export interface ExamSessionFormProps {
  isOpen: boolean;
  onClose: () => void;
  examSession?: ExamSession;
  onSuccess?: () => void;
}

export default function ExamSessionForm({
  isOpen,
  onClose,
  examSession,
  onSuccess,
}: ExamSessionFormProps) {
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);

  const [formData, setFormData] = useState({
    name: examSession?.name || '',
    description: examSession?.description || '',
    academicYear: examSession?.academicYear || new Date().getFullYear().toString(),
    startDate: examSession?.startDate ? format(new Date(examSession.startDate), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
    endDate: examSession?.endDate ? format(new Date(examSession.endDate), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
    registrationDeadline: examSession?.registrationDeadline ? format(new Date(examSession.registrationDeadline), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
    courses: examSession?.courses || [] as string[],
    roomId: examSession?.roomId || '',
    isActive: examSession?.isActive ?? true,
    notes: examSession?.notes || '',
  });

  useEffect(() => {
    if (isOpen) {
      const allCourses = CourseService.getAll();
      const allRooms = RoomService.getAll();
      setCourses(allCourses);
      setRooms(allRooms);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.academicYear) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      toast.error('La date de fin doit être après la date de début');
      return;
    }

    setIsSubmitting(true);
    try {
      const sessionData = {
        name: formData.name,
        description: formData.description || undefined,
        academicYear: formData.academicYear,
        startDate: new Date(formData.startDate),
        endDate: new Date(formData.endDate),
        registrationDeadline: new Date(formData.registrationDeadline),
        courses: formData.courses,
        roomId: formData.roomId || undefined,
        isActive: formData.isActive,
        notes: formData.notes || undefined,
      };

      if (examSession) {
        ExamSessionService.update(examSession.id, sessionData);
        toast.success('Session d\'examen mise à jour avec succès');
      } else {
        ExamSessionService.create(sessionData);
        toast.success('Session d\'examen créée avec succès');
      }

      onSuccess?.();
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de la sauvegarde de la session');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const courseOptions = courses.map(c => ({
    value: c.id,
    label: `${c.title} - ${c.instrument?.name || ''}`,
  }));

  const roomOptions = rooms.map(r => ({
    value: r.id,
    label: `${r.name} (${r.establishment})`,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={examSession ? 'Modifier la session d\'examen' : 'Nouvelle session d\'examen'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Nom de la session" required>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="input"
              placeholder="Ex: Examens de fin d'année 2024-2025"
              required
            />
          </FormField>

          <FormField label="Année académique" required>
            <input
              type="text"
              value={formData.academicYear}
              onChange={(e) => setFormData(prev => ({ ...prev, academicYear: e.target.value }))}
              className="input"
              placeholder="Ex: 2024-2025"
              required
            />
          </FormField>

          <FormField label="Date de début" required>
            <input
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
              className="input"
              required
            />
          </FormField>

          <FormField label="Date de fin" required>
            <input
              type="date"
              value={formData.endDate}
              onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
              className="input"
              required
            />
          </FormField>

          <FormField label="Date limite d'inscription" required>
            <input
              type="date"
              value={formData.registrationDeadline}
              onChange={(e) => setFormData(prev => ({ ...prev, registrationDeadline: e.target.value }))}
              className="input"
              required
            />
          </FormField>

          <FormField label="Salle">
            <Select
              value={formData.roomId}
              onChange={(value) => setFormData(prev => ({ ...prev, roomId: value }))}
              options={[{ value: '', label: 'Aucune salle' }, ...roomOptions]}
            />
          </FormField>

          <FormField label="Statut">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                className="checkbox"
              />
              <span className="text-sm text-gray-700">Session active</span>
            </label>
          </FormField>
        </div>

        <FormField label="Cours concernés">
          <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-200 rounded-lg p-3">
            {courseOptions.length === 0 ? (
              <p className="text-sm text-gray-500">Aucun cours disponible</p>
            ) : (
              courseOptions.map(option => (
                <label key={option.value} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded">
                  <input
                    type="checkbox"
                    checked={formData.courses.includes(option.value)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData(prev => ({
                          ...prev,
                          courses: [...prev.courses, option.value],
                        }));
                      } else {
                        setFormData(prev => ({
                          ...prev,
                          courses: prev.courses.filter(id => id !== option.value),
                        }));
                      }
                    }}
                    className="checkbox"
                  />
                  <span className="text-sm text-gray-700">{option.label}</span>
                </label>
              ))
            )}
          </div>
        </FormField>

        <FormField label="Description">
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Description de la session d'examen..."
            rows={3}
          />
        </FormField>

        <FormField label="Notes">
          <Textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            placeholder="Notes internes..."
            rows={2}
          />
        </FormField>

        <FormActions
          onCancel={onClose}
          onSubmit={handleSubmit}
          submitLabel={examSession ? 'Modifier' : 'Créer'}
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
}

