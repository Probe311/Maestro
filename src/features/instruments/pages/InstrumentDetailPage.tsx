import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Instrument } from '../../../shared/types';
import { InstrumentService } from '../services/instrumentService';
import { ROUTES } from '../../../shared/constants/routes';
import { Button } from '../../../shared/components/Button';
import { Badge } from '../../../shared/components/Badge';
import { Modal } from '../../../shared/components/Modal';
import InstrumentForm from '../components/InstrumentForm/InstrumentForm';
import InstrumentLoanModal from '../components/InstrumentLoanModal';
import InstrumentLoanList from '../components/InstrumentLoanList';
import { getInstrumentIconClass } from '../../../shared/utils/instrumentIconUtils';
import { Tabs } from '../../../shared/components';

const categoryLabels: Record<string, string> = {
  strings: 'Cordes',
  woodwind: 'Bois',
  brass: 'Cuivres',
  percussion: 'Percussion',
  keyboard: 'Clavier',
  modern: 'Moderne',
};

const difficultyLabels: Record<string, string> = {
  beginner: 'Débutant',
  intermediate: 'Intermédiaire',
  advanced: 'Avancé',
  expert: 'Expert',
};

export default function InstrumentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [instrument, setInstrument] = useState<Instrument | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isLoanModalOpen, setIsLoanModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'loans'>('details');

  useEffect(() => {
    let isMounted = true;
    
    if (id) {
      const data = InstrumentService.getById(id);
      if (isMounted) {
        setInstrument(data);
        setIsLoading(false);
      }
    }
    
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleDelete = () => {
    if (instrument && window.confirm('Êtes-vous sûr de vouloir supprimer cet instrument ?')) {
      InstrumentService.delete(instrument.id);
      navigate(ROUTES.INSTRUMENTS);
    }
  };

  const handleEditSubmit = () => {
    setIsEditOpen(false);
    if (id) {
      const updated = InstrumentService.getById(id);
      setInstrument(updated);
    }
  };

  const handleLoanSuccess = () => {
    if (id) {
      const updated = InstrumentService.getById(id);
      setInstrument(updated);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <i className="fas fa-spinner fa-spin text-primary-500 text-4xl" />
      </div>
    );
  }

  if (!instrument) {
    return (
      <div className="text-center py-12">
        <i className="fas fa-exclamation-triangle text-gray-300 text-6xl mb-4" />
        <p className="text-gray-600 text-lg mb-4">Instrument introuvable</p>
        <Link to={ROUTES.INSTRUMENTS}>
          <Button variant="primary">Retour au catalogue</Button>
        </Link>
      </div>
    );
  }

  const availabilityPercentage =
    instrument.totalCount > 0
      ? Math.round((instrument.availableCount / instrument.totalCount) * 100)
      : 0;

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to={ROUTES.INSTRUMENTS}>
              <Button variant="ghost" icon="fa-arrow-left" size="sm">
                Retour
              </Button>
            </Link>
            <div>
              <h1 className="text-4xl font-bold mb-2">{instrument.name}</h1>
              <p className="text-gray-600 text-lg">
                {categoryLabels[instrument.category]} • {difficultyLabels[instrument.difficulty]}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" icon="fa-edit" onClick={() => setIsEditOpen(true)}>
              Modifier
            </Button>
            <Button variant="danger" icon="fa-trash" onClick={handleDelete}>
              Supprimer
            </Button>
          </div>
        </div>
      </div>

      {/* Onglets */}
      <div className="mb-6">
        <Tabs
          tabs={[
            { id: 'details', label: 'Détails', icon: 'fa-info-circle' },
            { id: 'loans', label: 'Prêts', icon: 'fa-hand-holding' },
          ]}
          activeTab={activeTab}
          onTabChange={(tab) => setActiveTab(tab as 'details' | 'loans')}
        />
      </div>

      {activeTab === 'details' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informations principales */}
          <div className="lg:col-span-2 space-y-6">
          {/* Icône et description */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center gap-6 mb-6">
              <div className="w-24 h-24 bg-primary-100 rounded-lg flex items-center justify-center">
                <i className={`${getInstrumentIconClass(instrument.icon)} ${instrument.icon} text-primary-600 text-5xl`} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="primary">{categoryLabels[instrument.category]}</Badge>
                  {instrument.subcategory && (
                    <Badge variant="gray">{instrument.subcategory}</Badge>
                  )}
                </div>
                <p className="text-gray-600">{difficultyLabels[instrument.difficulty]}</p>
              </div>
            </div>
            {instrument.description && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-700">{instrument.description}</p>
              </div>
            )}
          </div>

          {/* Stock et disponibilité */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Stock et disponibilité</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Total</span>
                <span className="text-xl font-bold text-gray-900">{instrument.totalCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Disponible</span>
                <span className="text-xl font-bold text-primary-600">
                  {instrument.availableCount}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Prêté</span>
                <span className="text-xl font-bold text-gray-900">
                  {instrument.totalCount - instrument.availableCount}
                </span>
              </div>
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-600">Taux de disponibilité</span>
                  <span className="font-semibold">{availabilityPercentage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full ${
                      availabilityPercentage >= 50
                        ? 'bg-success-500'
                        : availabilityPercentage >= 25
                        ? 'bg-warning-500'
                        : 'bg-error-500'
                    }`}
                    style={{ width: `${availabilityPercentage}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Notes de maintenance */}
          {instrument.maintenanceNotes && (
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Notes de maintenance</h3>
              <p className="text-gray-700">{instrument.maintenanceNotes}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Informations rapides */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations</h3>
            <div className="space-y-3">
              {instrument.location && (
                <div>
                  <div className="text-sm text-gray-600 mb-1">Localisation</div>
                  <div className="flex items-center gap-2">
                    <i className="fas fa-map-marker-alt text-primary-500" />
                    <span className="font-medium">{instrument.location}</span>
                  </div>
                </div>
              )}
              {instrument.typicalAgeRange && (
                <div>
                  <div className="text-sm text-gray-600 mb-1">Tranche d'âge</div>
                  <div className="flex items-center gap-2">
                    <i className="fas fa-birthday-cake text-primary-500" />
                    <span className="font-medium">
                      {instrument.typicalAgeRange.min} - {instrument.typicalAgeRange.max} ans
                    </span>
                  </div>
                </div>
              )}
              <div>
                <div className="text-sm text-gray-600 mb-1">Créé le</div>
                <div className="flex items-center gap-2">
                  <i className="fas fa-calendar text-primary-500" />
                  <span className="font-medium">
                    {new Date(instrument.createdAt).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      {activeTab === 'loans' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Prêts d'instruments</h3>
              {instrument && instrument.availableCount > 0 && (
                <Button variant="primary" icon="fa-plus" onClick={() => setIsLoanModalOpen(true)}>
                  Nouveau prêt
                </Button>
              )}
            </div>
            <InstrumentLoanList
              instrumentId={instrument?.id}
              showActiveOnly={false}
              onReturn={handleLoanSuccess}
            />
          </div>
        </div>
      )}

      {/* Modal d'édition */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Modifier l'instrument"
        size="lg"
      >
        <InstrumentForm
          instrument={instrument}
          onSubmit={handleEditSubmit}
          onCancel={() => setIsEditOpen(false)}
        />
      </Modal>

      {/* Modal de prêt */}
      <InstrumentLoanModal
        isOpen={isLoanModalOpen}
        onClose={() => setIsLoanModalOpen(false)}
        instrumentId={instrument?.id}
        onSuccess={handleLoanSuccess}
      />
    </div>
  );
}

