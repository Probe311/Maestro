import { useState, useMemo } from 'react';
import { Student, StudentStatus, Level } from '../../../../shared/types';
import { StudentService } from '../../services/studentService';
import { StudentCard } from '../StudentCard';
import { StudentTable } from '../StudentTable';
import { Button, EmptyState, ViewModeToggle } from '../../../../shared/components';
import { StudentExportService } from '../../services/exportService';
import { useDebounce } from '../../../../shared/hooks/useDebounce';
import { useIsMobile } from '../../../../shared/hooks/useMediaQuery';

export interface StudentListProps {
  students: Student[];
  onRefresh?: () => void;
  onView?: (student: Student) => void;
  onEdit?: (student: Student) => void;
  onDelete?: (student: Student) => void;
}

const statusOptions = [
  { value: 'all', label: 'Tous les statuts' },
  { value: StudentStatus.ACTIVE, label: 'Actif' },
  { value: StudentStatus.PENDING, label: 'En attente' },
  { value: StudentStatus.SUSPENDED, label: 'Suspendu' },
  { value: StudentStatus.GRADUATED, label: 'Diplômé' },
  { value: StudentStatus.CANCELLED, label: 'Annulé' },
];

const levelOptions = [
  { value: 'all', label: 'Tous les niveaux' },
  { value: Level.BEGINNER, label: 'Débutant' },
  { value: Level.ELEMENTARY, label: 'Élémentaire' },
  { value: Level.INTERMEDIATE, label: 'Intermédiaire' },
  { value: Level.ADVANCED, label: 'Avancé' },
  { value: Level.EXPERT, label: 'Expert' },
  { value: Level.PROFESSIONAL, label: 'Professionnel' },
];

export default function StudentList({ students, onRefresh, onView, onEdit, onDelete }: StudentListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  
  const isMobile = useIsMobile();
  const debouncedSearch = useDebounce(searchQuery, 300);

  const filteredStudents = useMemo(() => {
    let filtered = students;

    // Recherche
    if (debouncedSearch) {
      const lowerQuery = debouncedSearch.toLowerCase();
      filtered = filtered.filter(
        (student) =>
          student.firstName.toLowerCase().includes(lowerQuery) ||
          student.lastName.toLowerCase().includes(lowerQuery) ||
          student.email.toLowerCase().includes(lowerQuery) ||
          student.studentId.toLowerCase().includes(lowerQuery)
      );
    }

    // Filtre par statut
    if (selectedStatus !== 'all') {
      filtered = filtered.filter((s) => s.status === selectedStatus);
    }

    // Filtre par niveau
    if (selectedLevel !== 'all') {
      filtered = filtered.filter((s) => s.currentLevel === selectedLevel);
    }

    return filtered;
  }, [students, debouncedSearch, selectedStatus, selectedLevel]);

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
              placeholder="Rechercher un élève (nom, email, numéro)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-modern w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Filtre statut */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="input-modern px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {/* Filtre niveau */}
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="input-modern px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white"
            >
              {levelOptions.map((option) => (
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
          {filteredStudents.length} élève{filteredStudents.length > 1 ? 's' : ''} trouvé
          {filteredStudents.length !== students.length ? ` sur ${students.length}` : ''}
        </p>
        <div className="flex gap-2">
          {filteredStudents.length > 0 && (
            <>
              <Button
                variant="outline"
                size="sm"
                icon="fa-file-csv"
                onClick={() => StudentExportService.exportToCSV(filteredStudents)}
              >
                Exporter CSV
              </Button>
              <Button
                variant="outline"
                size="sm"
                icon="fa-file-alt"
                onClick={() => StudentExportService.exportToText(filteredStudents)}
              >
                Exporter TXT
              </Button>
            </>
          )}
          {onRefresh && (
            <Button variant="outline" size="sm" icon="fa-sync" onClick={onRefresh}>
              Actualiser
            </Button>
          )}
        </div>
      </div>

      {/* Liste des élèves */}
      {effectiveViewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.map((student) => (
            <StudentCard key={student.id} student={student} onView={onView} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </div>
      ) : (
        <StudentTable students={filteredStudents} onView={onView} onEdit={onEdit} onDelete={onDelete} />
      )}

      {filteredStudents.length === 0 && (
        <EmptyState
          icon="fa-user-graduate"
          title="Aucun élève trouvé"
          description={
            searchQuery || selectedStatus !== 'all' || selectedLevel !== 'all'
              ? 'Essayez de modifier vos critères de recherche'
              : 'Commencez par ajouter un élève'
          }
          variant="card"
        />
      )}
    </div>
  );
}

