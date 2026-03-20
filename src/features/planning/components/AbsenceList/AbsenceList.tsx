import { useState, useMemo } from 'react';
import { Absence, AbsenceType, AbsenceStatus } from '../../../../shared/types';
import { AbsenceService } from '../../services/absenceService';
import { Table } from '../../../../shared/components/Table';
import { FilterBar } from '../../../../shared/components/FilterBar';
import { FilterSelect } from '../../../../shared/components/FilterSelect';
import { Badge } from '../../../../shared/components/Badge';
import { Button } from '../../../../shared/components/Button';
import { EmptyState } from '../../../../shared/components/EmptyState';
import { format } from 'date-fns';
import { useToast } from '../../../../shared/components/Toast';
import { useAuthStore } from '../../../../shared/store/authStore';

export interface AbsenceListProps {
  userId?: string;
  onAbsenceClick?: (absence: Absence) => void;
  onApprove?: (absence: Absence) => void;
  onReject?: (absence: Absence) => void;
  onEdit?: (absence: Absence) => void;
}

const absenceTypeLabels: Record<AbsenceType, string> = {
  [AbsenceType.SICK]: 'Maladie',
  [AbsenceType.VACATION]: 'Vacances',
  [AbsenceType.PERSONAL]: 'Personnel',
  [AbsenceType.PROFESSIONAL]: 'Professionnel',
  [AbsenceType.OTHER]: 'Autre',
};

const absenceStatusLabels: Record<AbsenceStatus, string> = {
  [AbsenceStatus.PENDING]: 'En attente',
  [AbsenceStatus.APPROVED]: 'Approuvée',
  [AbsenceStatus.REJECTED]: 'Refusée',
  [AbsenceStatus.CANCELLED]: 'Annulée',
};

export default function AbsenceList({
  userId,
  onAbsenceClick,
  onApprove,
  onReject,
  onEdit,
}: AbsenceListProps) {
  const toast = useToast();
  const { user } = useAuthStore();
  const [absences, setAbsences] = useState<Absence[]>([]);
  const [filterType, setFilterType] = useState<AbsenceType | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<AbsenceStatus | 'all'>('all');

  // Charger les absences
  useMemo(() => {
    const loadAbsences = () => {
      let allAbsences = AbsenceService.getAll();
      
      // Filtrer par utilisateur si fourni
      if (userId) {
        allAbsences = allAbsences.filter((a) => a.userId === userId);
      }
      
      setAbsences(allAbsences);
    };

    loadAbsences();
  }, [userId]);

  // Filtrer les absences
  const filteredAbsences = useMemo(() => {
    return absences.filter((absence) => {
      if (filterType !== 'all' && absence.type !== filterType) {
        return false;
      }
      if (filterStatus !== 'all' && absence.status !== filterStatus) {
        return false;
      }
      return true;
    });
  }, [absences, filterType, filterStatus]);

  const handleApprove = (absence: Absence) => {
    if (!user) return;
    
    try {
      AbsenceService.approve(absence.id, user.id);
      setAbsences(AbsenceService.getAll());
      toast.success('Absence approuvée');
      onApprove?.(absence);
    } catch (error) {
      toast.error('Erreur lors de l\'approbation');
    }
  };

  const handleReject = (absence: Absence) => {
    if (!user) return;
    
    try {
      AbsenceService.reject(absence.id, user.id);
      setAbsences(AbsenceService.getAll());
      toast.success('Absence refusée');
      onReject?.(absence);
    } catch (error) {
      toast.error('Erreur lors du refus');
    }
  };

  const handleCancel = (absence: Absence) => {
    try {
      AbsenceService.cancel(absence.id);
      setAbsences(AbsenceService.getAll());
      toast.success('Absence annulée');
    } catch (error) {
      toast.error('Erreur lors de l\'annulation');
    }
  };

  const getStatusBadge = (status: AbsenceStatus) => {
    const variants: Record<AbsenceStatus, 'primary' | 'success' | 'warning' | 'error' | 'gray'> = {
      [AbsenceStatus.PENDING]: 'warning',
      [AbsenceStatus.APPROVED]: 'success',
      [AbsenceStatus.REJECTED]: 'error',
      [AbsenceStatus.CANCELLED]: 'gray',
    };

    return (
      <Badge variant={variants[status]} size="sm">
        {absenceStatusLabels[status]}
      </Badge>
    );
  };

  const columns = [
    {
      key: 'type',
      label: 'Type',
      render: (absence: Absence) => absenceTypeLabels[absence.type],
    },
    {
      key: 'dates',
      label: 'Période',
      render: (absence: Absence) => (
        <div className="text-sm">
          <div>{format(new Date(absence.startDate), 'dd/MM/yyyy')}</div>
          <div className="text-gray-500">au {format(new Date(absence.endDate), 'dd/MM/yyyy')}</div>
        </div>
      ),
    },
    {
      key: 'lessons',
      label: 'Leçons affectées',
      render: (absence: Absence) => (
        <span className="text-sm font-medium">{absence.lessons.length}</span>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      render: (absence: Absence) => getStatusBadge(absence.status),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (absence: Absence) => (
        <div className="flex items-center gap-2">
          {onEdit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(absence)}
              icon="fa-edit"
            >
              Modifier
            </Button>
          )}
          {absence.status === AbsenceStatus.PENDING && (
            <>
              {onApprove && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleApprove(absence)}
                  icon="fa-check"
                >
                  Approuver
                </Button>
              )}
              {onReject && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleReject(absence)}
                  icon="fa-times"
                >
                  Refuser
                </Button>
              )}
            </>
          )}
          {absence.status !== AbsenceStatus.CANCELLED && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleCancel(absence)}
              icon="fa-ban"
            >
              Annuler
            </Button>
          )}
        </div>
      ),
    },
  ];

  const typeOptions = [
    { value: 'all', label: 'Tous les types' },
    ...Object.entries(absenceTypeLabels).map(([value, label]) => ({
      value,
      label,
    })),
  ];

  const statusOptions = [
    { value: 'all', label: 'Tous les statuts' },
    ...Object.entries(absenceStatusLabels).map(([value, label]) => ({
      value,
      label,
    })),
  ];

  return (
    <div className="space-y-4">
      <FilterBar>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">Type:</label>
          <FilterSelect
            value={filterType}
            onChange={(value) => setFilterType(value as AbsenceType | 'all')}
            options={typeOptions}
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">Statut:</label>
          <FilterSelect
            value={filterStatus}
            onChange={(value) => setFilterStatus(value as AbsenceStatus | 'all')}
            options={statusOptions}
          />
        </div>
      </FilterBar>

      {filteredAbsences.length === 0 ? (
        <EmptyState
          variant="card"
          icon="fa-calendar-times"
          title="Aucune absence"
          description="Aucune absence ne correspond aux filtres sélectionnés."
        />
      ) : (
        <Table
          data={filteredAbsences}
          columns={columns}
          onRowClick={onAbsenceClick}
        />
      )}
    </div>
  );
}

