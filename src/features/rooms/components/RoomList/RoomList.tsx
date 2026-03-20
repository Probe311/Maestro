import { useState, useMemo } from 'react';
import { Room, RoomType, Establishment } from '../../../../shared/types';
import { RoomService } from '../../services/roomService';
import { RoomCard } from '../RoomCard';
import { Button, EmptyState, SearchInput } from '../../../../shared/components';
import { useDebounce } from '../../../../shared/hooks/useDebounce';
import { formatRoomType, formatEstablishment } from '../../../../shared/utils/roomUtils';

export interface RoomListProps {
  rooms: Room[];
  onRefresh?: () => void;
  onEdit?: (room: Room) => void;
  onDelete?: (room: Room) => void;
}

const roomTypeOptions = [
  { value: 'all', label: 'Tous les types' },
  { value: RoomType.CLASSROOM, label: 'Salle de cours' },
  { value: RoomType.REHEARSAL, label: 'Salle de répétition' },
  { value: RoomType.CONCERT, label: 'Salle de concert' },
  { value: RoomType.PRACTICE, label: 'Salle de pratique' },
  { value: RoomType.STORAGE, label: 'Stockage' },
];

const establishmentOptions = [
  { value: 'all', label: 'Tous les établissements' },
  { value: Establishment.CHATEAU_MANDAVIT, label: 'Château Mandavit' },
  { value: Establishment.LE_CASTEL, label: 'Le Castel' },
  { value: Establishment.ANCIENNE_BIBLIOTHEQUE, label: 'Ancienne bibliothèque' },
];

export default function RoomList({ rooms, onRefresh, onEdit, onDelete }: RoomListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedEstablishment, setSelectedEstablishment] = useState<string>('all');
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const debouncedSearch = useDebounce(searchQuery, 300);

  const filteredRooms = useMemo(() => {
    let filtered = rooms;

    // Recherche
    if (debouncedSearch) {
      const lowerQuery = debouncedSearch.toLowerCase();
      filtered = filtered.filter(
        (room) =>
          room.name.toLowerCase().includes(lowerQuery) ||
          room.number.toLowerCase().includes(lowerQuery) ||
          room.notes?.toLowerCase().includes(lowerQuery)
      );
    }

    // Filtre par type
    if (selectedType !== 'all') {
      filtered = filtered.filter((r) => r.type === selectedType);
    }

    // Filtre par établissement
    if (selectedEstablishment !== 'all') {
      filtered = filtered.filter((r) => r.establishment === selectedEstablishment);
    }

    // Filtre par disponibilité
    if (showAvailableOnly) {
      filtered = filtered.filter((r) => r.isAvailable);
    }

    // Tri alphabétique par nom
    filtered = [...filtered].sort((a, b) => {
      return a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' });
    });

    return filtered;
  }, [rooms, debouncedSearch, selectedType, selectedEstablishment, showAvailableOnly]);

  return (
    <div>
      {/* Barre de recherche et filtres */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Recherche */}
          <div className="flex-1">
            <SearchInput
              placeholder="Rechercher une salle..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Filtre type */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            {roomTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {/* Filtre établissement */}
          <select
            value={selectedEstablishment}
            onChange={(e) => setSelectedEstablishment(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            {establishmentOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {/* Filtre disponibilité */}
          <label className="flex items-center gap-2 px-4 py-2 border-2 border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50">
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
              className={`px-3 py-2 rounded-lg transition-colors ${
                viewMode === 'grid'
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <i className="fas fa-th" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-2 rounded-lg transition-colors ${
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
          {filteredRooms.length} salle{filteredRooms.length > 1 ? 's' : ''} trouvée
          {filteredRooms.length !== rooms.length ? ` sur ${rooms.length}` : ''}
        </p>
        {onRefresh && (
          <Button variant="outline" size="sm" icon="fa-sync" onClick={onRefresh}>
            Actualiser
          </Button>
        )}
      </div>

      {/* Liste des salles */}
      {filteredRooms.length === 0 ? (
        <EmptyState
          icon="fa-door-open"
          title="Aucune salle trouvée"
          description={
            searchQuery || selectedType !== 'all' || selectedEstablishment !== 'all' || showAvailableOnly
              ? 'Essayez de modifier vos critères de recherche'
              : 'Commencez par ajouter une salle'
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
          {filteredRooms.map((room) => (
            <RoomCard key={room.id} room={room} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  );
}

