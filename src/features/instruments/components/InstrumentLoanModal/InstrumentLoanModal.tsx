import { useState, useEffect } from 'react';
import { Student, Instrument, StudentInstrument } from '../../../../shared/types';
import { StudentInstrumentService } from '../../services/studentInstrumentService';
import { InstrumentService } from '../../services/instrumentService';
import { StudentService } from '../../../students/services/studentService';
import { Modal, Button, FormActionsCompact } from '../../../../shared/components';
import { useToast } from '../../../../shared/components/Toast';

export interface InstrumentLoanModalProps {
  isOpen: boolean;
  onClose: () => void;
  instrumentId?: string;
  studentId?: string;
  loan?: StudentInstrument;
  onSuccess?: () => void;
}

export default function InstrumentLoanModal({
  isOpen,
  onClose,
  instrumentId,
  studentId,
  loan,
  onSuccess,
}: InstrumentLoanModalProps) {
  const toast = useToast();
  const [students, setStudents] = useState<Student[]>([]);
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [formData, setFormData] = useState({
    studentId: studentId || '',
    instrumentId: instrumentId || '',
    assignedDate: new Date().toISOString().split('T')[0],
    condition: 'Bon état',
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Charger les élèves et instruments
      const allStudents = StudentService.getAll();
      const allInstruments = InstrumentService.getAll();
      setStudents(allStudents);
      setInstruments(allInstruments);

      if (loan) {
        setFormData({
          studentId: loan.studentId,
          instrumentId: loan.instrumentId,
          assignedDate: new Date(loan.assignedDate).toISOString().split('T')[0],
          condition: loan.condition,
          notes: loan.notes || '',
        });
      } else {
        setFormData({
          studentId: studentId || '',
          instrumentId: instrumentId || '',
          assignedDate: new Date().toISOString().split('T')[0],
          condition: 'Bon état',
          notes: '',
        });
      }
    }
  }, [isOpen, loan, studentId, instrumentId]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.studentId) {
      newErrors.studentId = 'L\'élève est requis';
    }

    if (!formData.instrumentId) {
      newErrors.instrumentId = 'L\'instrument est requis';
    }

    if (!formData.assignedDate) {
      newErrors.assignedDate = 'La date de prêt est requise';
    }

    if (!formData.condition.trim()) {
      newErrors.condition = 'L\'état de l\'instrument est requis';
    }

    // Vérifier la disponibilité de l'instrument
    if (formData.instrumentId && !loan) {
      const instrument = instruments.find((i) => i.id === formData.instrumentId);
      if (instrument && instrument.availableCount <= 0) {
        newErrors.instrumentId = 'Aucun instrument disponible';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setIsLoading(true);

    try {
      if (loan) {
        // Pour l'instant, on ne peut que retourner un prêt
        // La modification d'un prêt actif nécessiterait plus de logique
        toast.success('Prêt enregistré avec succès');
      } else {
        StudentInstrumentService.create({
          studentId: formData.studentId,
          instrumentId: formData.instrumentId,
          assignedDate: new Date(formData.assignedDate),
          condition: formData.condition,
          notes: formData.notes || undefined,
        });
        toast.success('Prêt d\'instrument créé avec succès');
      }

      onSuccess?.();
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de la création du prêt');
    } finally {
      setIsLoading(false);
    }
  };

  const availableInstruments = instruments.filter((i) => i.availableCount > 0 || loan?.instrumentId === i.id);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={loan ? 'Détails du prêt' : 'Nouveau prêt d\'instrument'}
      size="lg"
      headerActions={
        <FormActionsCompact
          onCancel={onClose}
          onSubmit={handleSubmit}
          submitLabel={loan ? 'Enregistrer' : 'Créer'}
          cancelLabel="Annuler"
        />
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Sélection de l'élève */}
        <div>
          <label htmlFor="studentId" className="block text-sm font-medium text-gray-700 mb-2">
            Élève <span className="text-error-500">*</span>
          </label>
          <select
            id="studentId"
            value={formData.studentId}
            onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
            disabled={!!loan || !!studentId}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
              errors.studentId ? 'border-error-500' : 'border-gray-300'
            } ${loan || studentId ? 'bg-gray-100' : ''}`}
          >
            <option value="">Sélectionner un élève</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.firstName} {student.lastName}
              </option>
            ))}
          </select>
          {errors.studentId && <p className="mt-1 text-sm text-error-500">{errors.studentId}</p>}
        </div>

        {/* Sélection de l'instrument */}
        <div>
          <label htmlFor="instrumentId" className="block text-sm font-medium text-gray-700 mb-2">
            Instrument <span className="text-error-500">*</span>
          </label>
          <select
            id="instrumentId"
            value={formData.instrumentId}
            onChange={(e) => setFormData({ ...formData, instrumentId: e.target.value })}
            disabled={!!loan || !!instrumentId}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
              errors.instrumentId ? 'border-error-500' : 'border-gray-300'
            } ${loan || instrumentId ? 'bg-gray-100' : ''}`}
          >
            <option value="">Sélectionner un instrument</option>
            {availableInstruments.map((instrument) => (
              <option key={instrument.id} value={instrument.id}>
                {instrument.name} ({instrument.availableCount} disponible{instrument.availableCount > 1 ? 's' : ''})
              </option>
            ))}
          </select>
          {errors.instrumentId && <p className="mt-1 text-sm text-error-500">{errors.instrumentId}</p>}
        </div>

        {/* Date de prêt */}
        <div>
          <label htmlFor="assignedDate" className="block text-sm font-medium text-gray-700 mb-2">
            Date de prêt <span className="text-error-500">*</span>
          </label>
          <input
            id="assignedDate"
            type="date"
            value={formData.assignedDate}
            onChange={(e) => setFormData({ ...formData, assignedDate: e.target.value })}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
              errors.assignedDate ? 'border-error-500' : 'border-gray-300'
            }`}
          />
          {errors.assignedDate && <p className="mt-1 text-sm text-error-500">{errors.assignedDate}</p>}
        </div>

        {/* État de l'instrument */}
        <div>
          <label htmlFor="condition" className="block text-sm font-medium text-gray-700 mb-2">
            État de l'instrument <span className="text-error-500">*</span>
          </label>
          <select
            id="condition"
            value={formData.condition}
            onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
              errors.condition ? 'border-error-500' : 'border-gray-300'
            }`}
          >
            <option value="Excellent">Excellent</option>
            <option value="Bon état">Bon état</option>
            <option value="État moyen">État moyen</option>
            <option value="À réparer">À réparer</option>
          </select>
          {errors.condition && <p className="mt-1 text-sm text-error-500">{errors.condition}</p>}
        </div>

        {/* Notes */}
        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
            Notes
          </label>
          <textarea
            id="notes"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder="Notes supplémentaires sur le prêt..."
          />
        </div>
      </form>
    </Modal>
  );
}

