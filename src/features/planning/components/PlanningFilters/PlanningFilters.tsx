import { useMemo, useState, useEffect } from 'react';
import { Establishment, Room } from '../../../../shared/types';
import { Instrument } from '../../../../shared/types';
import { Teacher } from '../../../../shared/types';
import { formatEstablishment } from '../../../../shared/utils/roomUtils';
import { StorageService } from '../../../../shared/services/storageService';
import { InstrumentService } from '../../../instruments/services/instrumentService';
import { TeacherService } from '../../../teachers/services/teacherService';
import { Dropdown } from '../../../../shared/components/Dropdown';

export interface PlanningFilters {
  establishment?: Establishment;
  roomId?: string;
  instrumentId?: string;
  teacherId?: string;
}

interface PlanningFiltersProps {
  filters: PlanningFilters;
  onFiltersChange: (filters: PlanningFilters) => void;
}

export default function PlanningFilters({ filters, onFiltersChange }: PlanningFiltersProps) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);

  // Charger les données au montage
  useEffect(() => {
    const loadData = () => {
      const loadedRooms = StorageService.get<Room[]>('rooms') || [];
      const loadedInstruments = InstrumentService.getAll();
      const loadedTeachers = TeacherService.getAll();
      
      setRooms(loadedRooms);
      setInstruments(loadedInstruments);
      setTeachers(loadedTeachers);
    };

    // Charger immédiatement
    loadData();
  }, []);

  // Fonction de tri intelligente pour les salles
  const sortRooms = (a: Room, b: Room): number => {
    // Extraire le numéro/lettre de la salle depuis le champ "number"
    const numA = a.number || '';
    const numB = b.number || '';
    
    // Si les deux sont des nombres, trier numériquement
    const numAInt = parseInt(numA, 10);
    const numBInt = parseInt(numB, 10);
    
    if (!isNaN(numAInt) && !isNaN(numBInt)) {
      return numAInt - numBInt;
    }
    
    // Si l'un est un nombre et l'autre non, mettre les nombres en premier
    if (!isNaN(numAInt) && isNaN(numBInt)) {
      return -1;
    }
    if (isNaN(numAInt) && !isNaN(numBInt)) {
      return 1;
    }
    
    // Sinon, trier alphabétiquement
    return numA.localeCompare(numB, 'fr', { sensitivity: 'base' });
  };

  // Filtrer et trier les salles selon l'emplacement sélectionné
  const availableRooms = useMemo(() => {
    if (!filters.establishment) {
      return [];
    }
    
    if (rooms.length === 0) {
      return [];
    }
    
    // Filtrer les salles par établissement
    const filtered = rooms.filter((room) => {
      // Vérifier que la salle a bien un établissement et qu'il correspond
      if (!room.establishment) {
        return false;
      }
      const matches = String(room.establishment) === String(filters.establishment);
      return matches;
    });
    
    // Trier intelligemment selon le type de numéro/lettre
    const sorted = [...filtered].sort(sortRooms);
    
    return sorted;
  }, [rooms, filters.establishment]);

  // Obtenir les établissements uniques et triés
  const establishments = useMemo(() => {
    if (rooms.length === 0) {
      // Si pas de salles, retourner tous les établissements possibles
      return [
        Establishment.ANCIENNE_BIBLIOTHEQUE,
        Establishment.CHATEAU_MANDAVIT,
        Establishment.LE_CASTEL,
      ].sort((a, b) => 
        formatEstablishment(a).localeCompare(formatEstablishment(b), 'fr', { sensitivity: 'base' })
      );
    }
    
    const unique = new Set<Establishment>();
    rooms.forEach((room) => {
      if (room.establishment) {
        unique.add(room.establishment);
      }
    });
    const establishmentsArray = Array.from(unique);
    
    // Si aucun établissement trouvé, utiliser tous les établissements possibles
    if (establishmentsArray.length === 0) {
      return [
        Establishment.ANCIENNE_BIBLIOTHEQUE,
        Establishment.CHATEAU_MANDAVIT,
        Establishment.LE_CASTEL,
      ].sort((a, b) => 
        formatEstablishment(a).localeCompare(formatEstablishment(b), 'fr', { sensitivity: 'base' })
      );
    }
    
    // Trier par nom formaté alphabétiquement
    return establishmentsArray.sort((a, b) => 
      formatEstablishment(a).localeCompare(formatEstablishment(b), 'fr', { sensitivity: 'base' })
    );
  }, [rooms]);

  // Instruments triés par ordre alphabétique
  const sortedInstruments = useMemo(() => {
    return [...instruments].sort((a, b) => 
      a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' })
    );
  }, [instruments]);

  // Professeurs triés par ordre alphabétique (nom puis prénom)
  const sortedTeachers = useMemo(() => {
    return [...teachers]
      .filter((teacher) => teacher.isActive)
      .sort((a, b) => {
        const nameA = `${a.lastName} ${a.firstName}`;
        const nameB = `${b.lastName} ${b.firstName}`;
        return nameA.localeCompare(nameB, 'fr', { sensitivity: 'base' });
      });
  }, [teachers]);

  const handleEstablishmentChange = (establishment: Establishment | '') => {
    onFiltersChange({
      ...filters,
      establishment: establishment || undefined,
      roomId: undefined, // Réinitialiser la salle si l'emplacement change
    });
  };

  const handleRoomChange = (roomId: string | '') => {
    onFiltersChange({
      ...filters,
      roomId: roomId || undefined,
    });
  };

  const handleInstrumentChange = (instrumentId: string | '') => {
    onFiltersChange({
      ...filters,
      instrumentId: instrumentId || undefined,
    });
  };

  const handleTeacherChange = (teacherId: string | '') => {
    onFiltersChange({
      ...filters,
      teacherId: teacherId || undefined,
    });
  };

  const clearFilters = () => {
    onFiltersChange({});
  };

  const hasActiveFilters = Object.keys(filters).some((key) => filters[key as keyof PlanningFilters]);

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          <i className="fas fa-filter mr-2 text-primary-600" />
          Filtres
        </h3>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="px-3 py-1.5 text-sm text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-colors border border-primary-200"
          >
            <i className="fas fa-times-circle mr-2" />
            Réinitialiser
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Filtre par emplacement */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <i className="fas fa-building mr-2 text-gray-500" />
            Emplacement
          </label>
          <select
            value={filters.establishment || ''}
            onChange={(e) => handleEstablishmentChange(e.target.value as Establishment | '')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
          >
            <option value="">Tous les emplacements</option>
            {establishments.length > 0 ? (
              establishments.map((establishment) => (
                <option key={establishment} value={establishment}>
                  {formatEstablishment(establishment)}
                </option>
              ))
            ) : (
              // Fallback: afficher tous les établissements même si les salles ne sont pas chargées
              <>
                <option value={Establishment.ANCIENNE_BIBLIOTHEQUE}>
                  {formatEstablishment(Establishment.ANCIENNE_BIBLIOTHEQUE)}
                </option>
                <option value={Establishment.CHATEAU_MANDAVIT}>
                  {formatEstablishment(Establishment.CHATEAU_MANDAVIT)}
                </option>
                <option value={Establishment.LE_CASTEL}>
                  {formatEstablishment(Establishment.LE_CASTEL)}
                </option>
              </>
            )}
          </select>
          {rooms.length === 0 && (
            <p className="mt-1 text-xs text-yellow-600">
              <i className="fas fa-exclamation-triangle mr-1" />
              Chargement des données...
            </p>
          )}
        </div>

        {/* Filtre par salle */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <i className="fas fa-door-open mr-2 text-gray-500" />
            Salle
          </label>
          <select
            value={filters.roomId || ''}
            onChange={(e) => handleRoomChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
            disabled={!filters.establishment}
          >
            <option value="">
              {filters.establishment ? 'Toutes les salles' : 'Sélectionnez un emplacement'}
            </option>
            {filters.establishment ? (
              availableRooms.length > 0 ? (
                availableRooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name}
                  </option>
                ))
              ) : (
                <option value="" disabled>
                  {rooms.length > 0 ? 'Aucune salle disponible' : 'Chargement des salles...'}
                </option>
              )
            ) : null}
          </select>
          {!filters.establishment && (
            <p className="mt-1 text-xs text-gray-500">
              <i className="fas fa-info-circle mr-1" />
              Sélectionnez d'abord un emplacement
            </p>
          )}
          {filters.establishment && availableRooms.length > 0 && (
            <p className="mt-1 text-xs text-gray-500">
              {availableRooms.length} salle{availableRooms.length > 1 ? 's' : ''} disponible{availableRooms.length > 1 ? 's' : ''}
            </p>
          )}
          {filters.establishment && rooms.length > 0 && availableRooms.length === 0 && (
            <p className="mt-1 text-xs text-yellow-600">
              <i className="fas fa-exclamation-triangle mr-1" />
              Aucune salle trouvée pour cet emplacement
            </p>
          )}
        </div>

        {/* Filtre par instrument */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <i className="fas fa-music mr-2 text-gray-500" />
            Instrument
          </label>
          <select
            value={filters.instrumentId || ''}
            onChange={(e) => handleInstrumentChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
          >
            <option value="">Tous les instruments</option>
            {sortedInstruments.map((instrument) => (
              <option key={instrument.id} value={instrument.id}>
                {instrument.name}
              </option>
            ))}
          </select>
        </div>

        {/* Filtre par professeur */}
        <div>
          <Dropdown
            label={
              <>
                <i className="fas fa-user-tie mr-2 text-gray-500" />
                Professeur
              </>
            }
            options={[
              { value: '', label: 'Tous les professeurs' },
              ...sortedTeachers.map((teacher) => ({
                value: teacher.id,
                label: `${teacher.firstName} ${teacher.lastName}`,
              })),
            ]}
            value={filters.teacherId || ''}
            onChange={(value) => handleTeacherChange(value)}
            placeholder="Tous les professeurs"
            searchable={true}
            maxHeight="320px"
          />
        </div>
      </div>
    </div>
  );
}

