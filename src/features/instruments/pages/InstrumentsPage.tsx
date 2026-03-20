import { useState, useEffect } from 'react';
import { Instrument } from '../../../shared/types';
import { InstrumentService } from '../services/instrumentService';
import { InstrumentList } from '../components/InstrumentList';
import { Button, Modal, FormActionsCompact, LoadingState } from '../../../shared/components';
import InstrumentForm from '../components/InstrumentForm/InstrumentForm';
import InstrumentLoanModal from '../components/InstrumentLoanModal';

export default function InstrumentsPage() {
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLoanModalOpen, setIsLoanModalOpen] = useState(false);
  const [editingInstrument, setEditingInstrument] = useState<Instrument | null>(null);
  const [selectedInstrumentForLoan, setSelectedInstrumentForLoan] = useState<Instrument | null>(null);

  const loadInstruments = () => {
    setIsLoading(true);
    const data = InstrumentService.getAll();
    setInstruments(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadInstruments();
  }, []);

  const handleCreate = () => {
    setEditingInstrument(null);
    setIsFormOpen(true);
  };

  const handleEdit = (instrument: Instrument) => {
    setEditingInstrument(instrument);
    setIsFormOpen(true);
  };

  const handleFormSubmit = () => {
    setIsFormOpen(false);
    setEditingInstrument(null);
    loadInstruments();
  };

  const handleFormCancel = () => {
    setIsFormOpen(false);
    setEditingInstrument(null);
  };

  if (isLoading) {
    return <LoadingState text="Chargement des instruments..." size="md" />;
  }

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Catalogue des Instruments</h1>
            <p className="text-gray-600 text-lg">
              Gérez le catalogue complet des instruments du conservatoire
            </p>
          </div>
          <Button variant="primary" icon="fa-plus" onClick={handleCreate}>
            Ajouter un instrument
          </Button>
        </div>
      </div>

      <InstrumentList
        instruments={instruments}
        onRefresh={loadInstruments}
        onEdit={handleEdit}
        onLoan={(instrument) => {
          setSelectedInstrumentForLoan(instrument);
          setIsLoanModalOpen(true);
        }}
      />

      {/* Modal de création/édition */}
      <Modal
        isOpen={isFormOpen}
        onClose={handleFormCancel}
        title={editingInstrument ? 'Modifier l\'instrument' : 'Nouvel instrument'}
        size="lg"
        headerActions={
          <FormActionsCompact
            onCancel={handleFormCancel}
            onSubmit={handleFormSubmit}
            submitLabel={editingInstrument ? 'Modifier' : 'Créer'}
            cancelLabel="Annuler"
          />
        }
      >
        <InstrumentForm
          instrument={editingInstrument}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
        />
      </Modal>

      {/* Modal de prêt */}
      <InstrumentLoanModal
        isOpen={isLoanModalOpen}
        onClose={() => {
          setIsLoanModalOpen(false);
          setSelectedInstrumentForLoan(null);
        }}
        instrumentId={selectedInstrumentForLoan?.id}
        onSuccess={() => {
          loadInstruments();
        }}
      />
    </div>
  );
}

