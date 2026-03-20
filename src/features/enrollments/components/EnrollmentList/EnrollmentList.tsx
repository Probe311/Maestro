import { useState, useMemo } from 'react';
import { Enrollment, EnrollmentStatus } from '../../../../shared/types';
import { EnrollmentCard } from '../EnrollmentCard';
import { Button } from '../../../../shared/components/Button';
import { useDebounce } from '../../../../shared/hooks/useDebounce';

export interface EnrollmentListProps {
  enrollments: Enrollment[];
  onRefresh?: () => void;
}

const statusOptions = [
  { value: 'all', label: 'Tous les statuts' },
  { value: EnrollmentStatus.PENDING, label: 'En attente' },
  { value: EnrollmentStatus.APPROVED, label: 'Approuvée' },
  { value: EnrollmentStatus.ACTIVE, label: 'Active' },
  { value: EnrollmentStatus.RENEWED, label: 'Renouvelée' },
  { value: EnrollmentStatus.CANCELLED, label: 'Annulée' },
  { value: EnrollmentStatus.EXPIRED, label: 'Expirée' },
];

export default function EnrollmentList({ enrollments, onRefresh }: EnrollmentListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');

  const debouncedSearch = useDebounce(searchQuery, 300);

  // Extraire les années académiques uniques
  const academicYears = useMemo(() => {
    const years = new Set(enrollments.map((e) => e.academicYear));
    return Array.from(years).sort().reverse();
  }, [enrollments]);

  const filteredEnrollments = useMemo(() => {
    let filtered = enrollments;

    // Recherche
    if (debouncedSearch) {
      const lowerQuery = debouncedSearch.toLowerCase();
      filtered = filtered.filter(
        (enrollment) =>
          (enrollment.student?.firstName?.toLowerCase().includes(lowerQuery)) ||
          (enrollment.student?.lastName?.toLowerCase().includes(lowerQuery)) ||
          (enrollment.student?.email?.toLowerCase().includes(lowerQuery)) ||
          (enrollment.academicYear?.toLowerCase().includes(lowerQuery))
      );
    }

    // Filtre par statut
    if (selectedStatus !== 'all') {
      filtered = filtered.filter((e) => e.status === selectedStatus);
    }

    // Filtre par année
    if (selectedYear !== 'all') {
      filtered = filtered.filter((e) => e.academicYear === selectedYear);
    }

    return filtered;
  }, [enrollments, debouncedSearch, selectedStatus, selectedYear]);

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
              placeholder="Rechercher une inscription (élève, année)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-modern w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

            {/* Filtre année */}
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="input-modern px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white"
            >
              <option value="all">Toutes les années</option>
              {academicYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Résultats */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-gray-600">
          {filteredEnrollments.length} inscription{filteredEnrollments.length > 1 ? 's' : ''} trouvée
          {filteredEnrollments.length !== enrollments.length ? ` sur ${enrollments.length}` : ''}
        </p>
        {onRefresh && (
          <Button variant="outline" size="sm" icon="fa-sync" onClick={onRefresh}>
            Actualiser
          </Button>
        )}
      </div>

      {/* Liste des inscriptions */}
      {filteredEnrollments.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-clipboard-list text-gray-400 text-3xl" />
          </div>
          <p className="text-gray-700 text-lg font-semibold mb-2">Aucune inscription trouvée</p>
          <p className="text-gray-500 text-sm">
            {searchQuery || selectedStatus !== 'all' || selectedYear !== 'all'
              ? 'Essayez de modifier vos critères de recherche'
              : 'Commencez par créer une inscription'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEnrollments.map((enrollment) => (
            <EnrollmentCard key={enrollment.id} enrollment={enrollment} />
          ))}
        </div>
      )}
    </div>
  );
}

