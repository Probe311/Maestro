import { useState, useEffect } from 'react';
import { StatisticsService, EnrollmentStatistics } from '../../services/statisticsService';
import { Card, StatItem, Button } from '../../../../shared/components';
import { ENROLLMENT_STATUS_LABELS } from '../../../../shared/constants/status';

export default function EnrollmentStatistics() {
  const [statistics, setStatistics] = useState<EnrollmentStatistics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = () => {
    setIsLoading(true);
    const stats = StatisticsService.getStatistics();
    setStatistics(stats);
    setIsLoading(false);
  };

  const handleExportCSV = () => {
    if (!statistics) return;

    const csv = StatisticsService.exportToCSV(statistics);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `statistiques-inscriptions-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <i className="fas fa-spinner fa-spin text-primary-500 text-4xl" />
      </div>
    );
  }

  if (!statistics) {
    return <div>Aucune statistique disponible</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Statistiques des inscriptions</h2>
        <Button variant="outline" icon="fa-download" onClick={handleExportCSV}>
          Exporter CSV
        </Button>
      </div>

      {/* Statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <StatItem
            label="Total inscriptions"
            value={statistics.total}
            icon="fa-clipboard-list"
            variant="info"
          />
        </Card>
        <Card>
          <StatItem
            label="Revenus totaux"
            value={`${statistics.totalRevenue.toFixed(2)}€`}
            icon="fa-euro-sign"
            variant="success"
          />
        </Card>
        <Card>
          <StatItem
            label="Montant moyen"
            value={`${statistics.averageAmount.toFixed(2)}€`}
            icon="fa-chart-line"
            variant="info"
          />
        </Card>
        <Card>
          <StatItem
            label="Taux de renouvellement"
            value={`${statistics.renewalRate.toFixed(1)}%`}
            icon="fa-sync"
            variant="success"
          />
        </Card>
        <Card>
          <StatItem
            label="Taux d'approbation"
            value={`${statistics.approvalRate.toFixed(1)}%`}
            icon="fa-check-circle"
            variant="success"
          />
        </Card>
      </div>

      {/* Répartition par statut */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Répartition par statut</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Object.entries(statistics.byStatus).map(([status, count]) => (
            <div key={status} className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-primary-600">{count}</div>
              <div className="text-sm text-gray-600 mt-1">
                {ENROLLMENT_STATUS_LABELS[status] || status}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Répartition par année académique */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Répartition par année académique</h3>
        <div className="space-y-2">
          {Object.entries(statistics.byAcademicYear)
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([year, count]) => (
              <div key={year} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="font-medium">{year}</span>
                <span className="text-primary-600 font-semibold">{count} inscription(s)</span>
              </div>
            ))}
        </div>
      </Card>
    </div>
  );
}

