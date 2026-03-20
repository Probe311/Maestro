import { useState, useMemo } from 'react';
import { Teacher, ContractType } from '../../../../shared/types';
import { TeacherService } from '../../services/teacherService';
import { TeacherCard } from '../TeacherCard';
import { TeacherTable } from '../TeacherTable';
import { Button, EmptyState, ViewModeToggle } from '../../../../shared/components';
import { useDebounce } from '../../../../shared/hooks/useDebounce';
import { useIsMobile } from '../../../../shared/hooks/useMediaQuery';

export interface TeacherListProps {
  teachers: Teacher[];
  onRefresh?: () => void;
  onEdit?: (teacher: Teacher) => void;
  onDelete?: (teacher: Teacher) => void;
}

const contractOptions = [
  { value: 'all', label: 'Tous les contrats' },
  { value: ContractType.PERMANENT, label: 'Permanent' },
  { value: ContractType.TEMPORARY, label: 'Temporaire' },
  { value: ContractType.PART_TIME, label: 'Temps partiel' },
  { value: ContractType.VOLUNTEER, label: 'Bénévole' },
];

export default function TeacherList({ teachers, onRefresh, onEdit, onDelete }: TeacherListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedContract, setSelectedContract] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  
  const isMobile = useIsMobile();
  const debouncedSearch = useDebounce(searchQuery, 300);

  const filteredTeachers = useMemo(() => {
    let filtered = teachers;

    // Recherche
    if (debouncedSearch) {
      const lowerQuery = debouncedSearch.toLowerCase();
      filtered = filtered.filter(
        (teacher) =>
          teacher.firstName.toLowerCase().includes(lowerQuery) ||
          teacher.lastName.toLowerCase().includes(lowerQuery) ||
          teacher.email.toLowerCase().includes(lowerQuery) ||
          teacher.teacherId.toLowerCase().includes(lowerQuery)
      );
    }

    // Filtre par type de contrat
    if (selectedContract !== 'all') {
      filtered = filtered.filter((t) => t.contractType === selectedContract);
    }

    return filtered;
  }, [teachers, debouncedSearch, selectedContract]);

  // Sur mobile, forcer la vue grille
  const effectiveViewMode = isMobile ? 'grid' : viewMode;

  return (
    <div>
      {/* Barre de recherche et filtres */}
      <div className="card p-5 mb-6">
        <div className="flex flex-col gap-4">
          {/* Recherche */}
          <div className="relative">
            <i className="fas fa-search absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un professeur (nom, email, numéro)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-modern w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Filtre contrat */}
            <select
              value={selectedContract}
              onChange={(e) => setSelectedContract(e.target.value)}
              className="input-modern px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white"
            >
              {contractOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {/* Mode d'affichage (desktop uniquement) */}
            {!isMobile && (
              <ViewModeToggle
                value={viewMode}
                onChange={setViewMode}
                options={[
                  { value: 'table', label: 'Tableau', icon: 'fa-table' },
                  { value: 'grid', label: 'Grille', icon: 'fa-th' },
                ]}
              />
            )}
          </div>
        </div>
      </div>

      {/* Résultats */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-gray-600">
          {filteredTeachers.length} professeur{filteredTeachers.length > 1 ? 's' : ''} trouvé
          {filteredTeachers.length !== teachers.length ? ` sur ${teachers.length}` : ''}
        </p>
        {onRefresh && (
          <Button variant="outline" size="sm" icon="fa-sync" onClick={onRefresh}>
            Actualiser
          </Button>
        )}
      </div>

      {/* Liste des professeurs */}
      {effectiveViewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTeachers.map((teacher) => (
            <TeacherCard key={teacher.id} teacher={teacher} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </div>
      ) : (
        <TeacherTable teachers={filteredTeachers} onEdit={onEdit} onDelete={onDelete} />
      )}

      {filteredTeachers.length === 0 && (
        <EmptyState
          icon="fa-chalkboard-teacher"
          title="Aucun professeur trouvé"
          description={
            searchQuery || selectedContract !== 'all'
              ? 'Essayez de modifier vos critères de recherche'
              : 'Commencez par ajouter un professeur'
          }
          variant="card"
        />
      )}
    </div>
  );
}

