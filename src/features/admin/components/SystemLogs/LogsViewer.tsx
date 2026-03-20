import { useState, useEffect } from 'react';
import { SystemLog } from '../../types/admin';
import { AdminService } from '../../services/adminService';
import { Card, Table, Badge, Button, Select } from '../../../../shared/components';
import { FormattedDate } from '../../../../shared/components';

const levelOptions = [
  { value: 'all', label: 'Tous les niveaux' },
  { value: 'info', label: 'Information' },
  { value: 'success', label: 'Succès' },
  { value: 'warning', label: 'Avertissement' },
  { value: 'error', label: 'Erreur' },
];

const categoryOptions = [
  { value: 'all', label: 'Toutes les catégories' },
  { value: 'auth', label: 'Authentification' },
  { value: 'user', label: 'Utilisateur' },
  { value: 'system', label: 'Système' },
  { value: 'security', label: 'Sécurité' },
  { value: 'database', label: 'Base de données' },
  { value: 'api', label: 'API' },
];

export default function LogsViewer() {
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [filters, setFilters] = useState({
    level: 'all' as string,
    category: 'all' as string,
  });

  useEffect(() => {
    loadLogs();
  }, [filters]);

  const loadLogs = () => {
    const filteredLogs = AdminService.getLogsFiltered({
      level: filters.level !== 'all' ? (filters.level as SystemLog['level']) : undefined,
      category: filters.category !== 'all' ? (filters.category as SystemLog['category']) : undefined,
    });
    setLogs(filteredLogs.slice(0, 100)); // Limiter à 100 logs
  };

  const getLevelColor = (level: SystemLog['level']) => {
    switch (level) {
      case 'error':
        return 'error';
      case 'warning':
        return 'warning';
      case 'success':
        return 'success';
      default:
        return 'info';
    }
  };

  const columns = [
    {
      key: 'timestamp',
      label: 'Date',
      render: (log: SystemLog) => (
        <FormattedDate date={log.createdAt} format="dd/MM/yyyy HH:mm:ss" />
      ),
    },
    {
      key: 'level',
      label: 'Niveau',
      render: (log: SystemLog) => (
        <Badge variant={getLevelColor(log.level)}>
          {log.level.toUpperCase()}
        </Badge>
      ),
    },
    {
      key: 'category',
      label: 'Catégorie',
      render: (log: SystemLog) => (
        <Badge variant="gray">{log.category}</Badge>
      ),
    },
    {
      key: 'message',
      label: 'Message',
      render: (log: SystemLog) => (
        <div className="max-w-md">
          <div className="text-gray-900">{log.message}</div>
          {log.userEmail && (
            <div className="text-sm text-gray-500 mt-1">
              <i className="fas fa-user mr-1" />
              {log.userEmail}
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Logs système</h2>
        <Button
          variant="ghost"
          onClick={() => {
            const deleted = AdminService.clearOldLogs(30);
            alert(`${deleted} logs supprimés`);
            loadLogs();
          }}
        >
          <i className="fas fa-trash mr-2" />
          Nettoyer les anciens logs
        </Button>
      </div>

      {/* Filtres */}
      <Card className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Niveau
            </label>
            <Select
              value={filters.level}
              onChange={(e) => setFilters({ ...filters, level: e.target.value })}
              options={levelOptions}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Catégorie
            </label>
            <Select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              options={categoryOptions}
            />
          </div>
        </div>
      </Card>

      {/* Table des logs */}
      <Table
        columns={columns}
        data={logs}
        searchable={false}
        emptyMessage="Aucun log trouvé"
      />
    </div>
  );
}

