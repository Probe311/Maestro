import { useState } from 'react';
import { Student, StudentInstrument } from '../../../shared/types';
import { Button, Badge, Modal, FormField, Select, Textarea, Table, FormattedDate } from '../../../shared/components';
import { StudentService } from '../services/studentService';
import { InstrumentService } from '../../instruments/services/instrumentService';

interface StudentInstrumentsTabProps {
  student: Student;
  editable?: boolean;
}

export default function StudentInstrumentsTab({ student, editable = false }: StudentInstrumentsTabProps) {
  // Normaliser les instruments pour s'assurer que tous ont leur propriété `instrument` résolue
  const normalizeInstruments = (instruments: StudentInstrument[]): StudentInstrument[] => {
    return instruments.map((si) => {
      if (!si.instrument && si.instrumentId) {
        const resolvedInstrument = InstrumentService.getById(si.instrumentId);
        if (resolvedInstrument) {
          return { ...si, instrument: resolvedInstrument };
        }
      }
      return si;
    });
  };

  const [instruments, setInstruments] = useState<StudentInstrument[]>(
    normalizeInstruments(student.instruments || [])
  );
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    instrumentId: '',
    condition: 'Bon état',
    notes: '',
  });

  const availableInstruments = InstrumentService.getAll().filter(
    (inst) => inst.availableCount > 0
  );

  const handleAssignInstrument = () => {
    if (!formData.instrumentId) return;

    const selectedInstrument = InstrumentService.getById(formData.instrumentId);
    if (!selectedInstrument) return;

    const newAssignment: StudentInstrument = {
      id: Math.random().toString(36).substring(2, 15),
      studentId: student.id,
      instrumentId: formData.instrumentId,
      instrument: selectedInstrument,
      assignedDate: new Date(),
      condition: formData.condition,
      notes: formData.notes || undefined,
    };

    const updatedInstruments = normalizeInstruments([...instruments, newAssignment]);
    setInstruments(updatedInstruments);
    StudentService.update(student.id, { instruments: updatedInstruments });

    // Mettre à jour la disponibilité de l'instrument
    InstrumentService.update(formData.instrumentId, {
      availableCount: selectedInstrument.availableCount - 1,
    });

    // Réinitialiser le formulaire
    setFormData({
      instrumentId: '',
      condition: 'Bon état',
      notes: '',
    });
    setIsAssignModalOpen(false);
  };

  const handleReturnInstrument = (assignmentId: string) => {
    const assignment = instruments.find((a) => a.id === assignmentId);
    if (!assignment) return;

    const updatedInstruments = normalizeInstruments(
      instruments.map((a) =>
        a.id === assignmentId ? { ...a, returnDate: new Date() } : a
      )
    );
    setInstruments(updatedInstruments);
    StudentService.update(student.id, { instruments: updatedInstruments });

    // Mettre à jour la disponibilité de l'instrument
    const instrument = InstrumentService.getById(assignment.instrumentId);
    if (instrument) {
      InstrumentService.update(assignment.instrumentId, {
        availableCount: instrument.availableCount + 1,
      });
    }
  };

  const columns = [
    {
      key: 'instrument',
      label: 'Instrument',
      render: (assignment: StudentInstrument) => {
        // Utiliser l'instrument existant ou le résoudre depuis instrumentId
        let instrument = assignment.instrument;
        if (!instrument && assignment.instrumentId) {
          instrument = InstrumentService.getById(assignment.instrumentId) || undefined;
        }
        
        if (!instrument) {
          return <span className="text-gray-400">Instrument introuvable (ID: {assignment.instrumentId || 'N/A'})</span>;
        }
        
        return (
          <div className="flex items-center gap-2">
            <i className={`fas ${instrument.icon || 'fa-music'} text-primary-500`} />
            <span className="font-medium">{instrument.name || 'Instrument inconnu'}</span>
          </div>
        );
      },
    },
    {
      key: 'assignedDate',
      label: 'Date d\'assignation',
      render: (assignment: StudentInstrument) => (
        <FormattedDate date={assignment.assignedDate} />
      ),
    },
    {
      key: 'returnDate',
      label: 'Date de retour',
      render: (assignment: StudentInstrument) =>
        assignment.returnDate ? <FormattedDate date={assignment.returnDate} /> : (
          <Badge variant="warning">En cours</Badge>
        ),
    },
    {
      key: 'condition',
      label: 'État',
      render: (assignment: StudentInstrument) => assignment.condition,
    },
    {
      key: 'notes',
      label: 'Notes',
      render: (assignment: StudentInstrument) => assignment.notes || '-',
    },
    ...(editable
      ? [
          {
            key: 'actions',
            label: 'Actions',
            render: (assignment: StudentInstrument) =>
              !assignment.returnDate ? (
                <Button
                  variant="outline"
                  size="sm"
                  icon="fa-undo"
                  onClick={() => handleReturnInstrument(assignment.id)}
                >
                  Retourner
                </Button>
              ) : null,
          },
        ]
      : []),
  ];

  const activeInstruments = instruments.filter((a) => !a.returnDate);
  const returnedInstruments = instruments.filter((a) => a.returnDate);

  return (
    <div className="space-y-6">
      {/* Actions */}
      {editable && (
        <div className="flex justify-end">
          <Button
            variant="primary"
            icon="fa-plus"
            onClick={() => setIsAssignModalOpen(true)}
            disabled={availableInstruments.length === 0}
          >
            Assigner un instrument
          </Button>
        </div>
      )}

      {/* Instruments actifs */}
      {activeInstruments.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Instruments assignés</h3>
          <Table columns={columns} data={activeInstruments} emptyMessage="Aucun instrument assigné" />
        </div>
      )}

      {/* Historique des retours */}
      {returnedInstruments.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Historique des retours</h3>
          <Table columns={columns} data={returnedInstruments} emptyMessage="Aucun retour enregistré" />
        </div>
      )}

      {instruments.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <i className="fas fa-guitar text-4xl mb-3 opacity-50" />
          <p>Aucun instrument assigné</p>
        </div>
      )}

      {/* Modal d'assignation */}
      {editable && (
        <Modal
          isOpen={isAssignModalOpen}
          onClose={() => setIsAssignModalOpen(false)}
          title="Assigner un instrument"
          size="md"
        >
          <div className="space-y-4">
            <FormField label="Instrument" required>
              <Select
                value={formData.instrumentId}
                onChange={(e) => setFormData({ ...formData, instrumentId: e.target.value })}
                options={availableInstruments.map((inst) => ({
                  value: inst.id,
                  label: `${inst.name} (${inst.availableCount} disponible${inst.availableCount > 1 ? 's' : ''})`,
                }))}
              />
            </FormField>

            <FormField label="État de l'instrument" required>
              <input
                type="text"
                value={formData.condition}
                onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                className="input-modern w-full"
                placeholder="Ex: Bon état, Neuf, etc."
              />
            </FormField>

            <FormField label="Notes">
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                placeholder="Notes additionnelles..."
              />
            </FormField>

            <div className="flex gap-3 justify-end mt-6">
              <Button variant="outline" onClick={() => setIsAssignModalOpen(false)}>
                Annuler
              </Button>
              <Button variant="primary" onClick={handleAssignInstrument} disabled={!formData.instrumentId}>
                Assigner
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

