import { useState, useMemo } from 'react';
import { Instrument, InstrumentCategory } from '../../../../shared/types';
import { InstrumentService } from '../../services/instrumentService';
import { InstrumentCard } from '../InstrumentCard';
import { Button, EmptyState } from '../../../../shared/components';
import { useDebounce } from '../../../../shared/hooks/useDebounce';

export interface InstrumentListProps {
  instruments: Instrument[];
  onRefresh?: () => void;
  onEdit?: (instrument: Instrument) => void;
  onLoan?: (instrument: Instrument) => void;
}

const categoryOptions = [
  { value: 'all', label: 'Toutes les catégories' },
  { value: InstrumentCategory.STRINGS, label: 'Cordes' },
  { value: InstrumentCategory.WOODWIND, label: 'Bois' },
  { value: InstrumentCategory.BRASS, label: 'Cuivres' },
  { value: InstrumentCategory.PERCUSSION, label: 'Percussion' },
  { value: InstrumentCategory.KEYBOARD, label: 'Clavier' },
  { value: InstrumentCategory.MODERN, label: 'Moderne' },
];

export default function InstrumentList({ instruments, onRefresh, onEdit, onLoan }: InstrumentListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const debouncedSearch = useDebounce(searchQuery, 300);

  const filteredInstruments = useMemo(() => {
    let filtered = instruments;

    // Recherche
    if (debouncedSearch) {
      const lowerQuery = debouncedSearch.toLowerCase();
      filtered = filtered.filter(
        (instrument) =>
          instrument.name.toLowerCase().includes(lowerQuery) ||
          instrument.category.toLowerCase().includes(lowerQuery) ||
          instrument.description?.toLowerCase().includes(lowerQuery)
      );
    }

    // Filtre par catégorie
    if (selectedCategory !== 'all') {
      filtered = filtered.filter((i) => i.category === selectedCategory);
    }

    // Filtre par disponibilité
    if (showAvailableOnly) {
      filtered = filtered.filter((i) => i.availableCount > 0);
    }

    // Tri alphabétique par nom
    filtered = [...filtered].sort((a, b) => {
      return a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' });
    });

    return filtered;
  }, [instruments, debouncedSearch, selectedCategory, showAvailableOnly]);

  return (
    <div>
      {/* Barre de recherche et filtres */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Recherche */}
          <div className="flex-1">
            <div className="relative">
              <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un instrument..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>

          {/* Filtre catégorie */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            {categoryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.value === 'all' ? option.label : option.label}
              </option>
            ))}
          </select>

          {/* Filtre disponibilité */}
          <label className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="checkbox"
              checked={showAvailableOnly}
              onChange={(e) => setShowAvailableOnly(e.target.checked)}
              className="rounded"
            />
            <span className="text-sm text-gray-700">Disponibles uniquement</span>
          </label>

          {/* Mode d'affichage */}
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-2 rounded-lg ${
                viewMode === 'grid'
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <i className="fas fa-th" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-2 rounded-lg ${
                viewMode === 'list'
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <i className="fas fa-list" />
            </button>
          </div>
        </div>
      </div>

      {/* Résultats */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-gray-600">
          {filteredInstruments.length} instrument{filteredInstruments.length > 1 ? 's' : ''} trouvé
          {filteredInstruments.length !== instruments.length ? ` sur ${instruments.length}` : ''}
        </p>
        {onRefresh && (
          <Button variant="outline" size="sm" icon="fa-sync" onClick={onRefresh}>
            Actualiser
          </Button>
        )}
      </div>

      {/* Liste des instruments */}
      {filteredInstruments.length === 0 ? (
        <EmptyState
          icon="fa-music"
          title="Aucun instrument trouvé"
          description={
            searchQuery || selectedCategory !== 'all' || showAvailableOnly
              ? 'Essayez de modifier vos critères de recherche'
              : 'Commencez par ajouter un instrument'
          }
          variant="card"
        />
      ) : (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'space-y-4'
          }
        >
          {filteredInstruments.map((instrument) => (
            <InstrumentCard key={instrument.id} instrument={instrument} onEdit={onEdit} onLoan={onLoan} />
          ))}
        </div>
      )}
    </div>
  );
}

