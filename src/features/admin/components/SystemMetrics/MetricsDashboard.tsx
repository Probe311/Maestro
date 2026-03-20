import { useState, useEffect } from 'react';
import { SystemMetric, SystemHealth, UserActivity } from '../../types/admin';
import { AdminService } from '../../services/adminService';
import { Card, StatItem, Table, Badge } from '../../../../shared/components';
import { FormattedDate } from '../../../../shared/components';

export default function MetricsDashboard() {
  const [metrics, setMetrics] = useState<SystemMetric[]>([]);
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [userActivity, setUserActivity] = useState<UserActivity[]>([]);

  useEffect(() => {
    loadMetrics();
    const interval = setInterval(loadMetrics, 30000); // Rafraîchir toutes les 30 secondes
    return () => clearInterval(interval);
  }, []);

  const loadMetrics = () => {
    setMetrics(AdminService.generateMetrics());
    setHealth(AdminService.getSystemHealth());
    setUserActivity(AdminService.getUserActivity());
  };

  const getHealthColor = (status: SystemHealth['status']) => {
    switch (status) {
      case 'healthy':
        return 'success';
      case 'degraded':
        return 'warning';
      case 'down':
        return 'error';
      default:
        return 'gray';
    }
  };

  const formatUptime = (seconds: number): string => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${days}j ${hours}h ${minutes}m`;
  };

  const metricsByCategory = metrics.reduce((acc, metric) => {
    if (!acc[metric.category]) {
      acc[metric.category] = [];
    }
    acc[metric.category].push(metric);
    return acc;
  }, {} as Record<string, SystemMetric[]>);

  const activityColumns = [
    {
      key: 'user',
      label: 'Utilisateur',
      render: (activity: UserActivity) => (
        <div>
          <div className="font-medium text-gray-900">{activity.userName}</div>
          <div className="text-sm text-gray-500">{activity.userEmail}</div>
        </div>
      ),
    },
    {
      key: 'lastLogin',
      label: 'Dernière connexion',
      render: (activity: UserActivity) => (
        activity.lastLogin ? (
          <FormattedDate date={activity.lastLogin} format="dd/MM/yyyy HH:mm" />
        ) : (
          <span className="text-gray-400">Jamais</span>
        )
      ),
    },
    {
      key: 'loginCount',
      label: 'Connexions',
      render: (activity: UserActivity) => (
        <span className="text-gray-700">{activity.loginCount}</span>
      ),
    },
    {
      key: 'actionsCount',
      label: 'Actions',
      render: (activity: UserActivity) => (
        <span className="text-gray-700">{activity.actionsCount}</span>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      render: (activity: UserActivity) => (
        <Badge variant={activity.isActive ? 'success' : 'warning'}>
          {activity.isActive ? 'Actif' : 'Inactif'}
        </Badge>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Métriques système</h2>
        <p className="text-gray-600">
          Vue d'ensemble des performances et de l'état du système.
        </p>
      </div>

      {/* Santé du système */}
      {health && (
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Santé du système</h3>
            <Badge variant={getHealthColor(health.status)}>
              {health.status === 'healthy' && 'Opérationnel'}
              {health.status === 'degraded' && 'Dégradé'}
              {health.status === 'down' && 'Hors service'}
            </Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="text-sm text-gray-500">Uptime</div>
              <div className="text-xl font-semibold text-gray-900">
                {formatUptime(health.uptime)}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Dernière vérification</div>
              <div className="text-xl font-semibold text-gray-900">
                <FormattedDate date={health.lastCheck} format="HH:mm:ss" />
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Services</div>
              <div className="flex gap-2 mt-1">
                {Object.entries(health.services).map(([service, status]) => (
                  <Badge key={service} variant={status === 'up' ? 'success' : 'error'} size="sm">
                    {service}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Métriques par catégorie */}
      {Object.entries(metricsByCategory).map(([category, categoryMetrics]) => (
        <Card key={category} className="mb-6">
          <h3 className="text-lg font-semibold mb-4 capitalize">{category}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categoryMetrics.map((metric) => (
              <StatItem
                key={metric.name}
                label={metric.name}
                value={`${metric.value} ${metric.unit}`}
                icon="fa-chart-line"
              />
            ))}
          </div>
        </Card>
      ))}

      {/* Activité des utilisateurs */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">Activité des utilisateurs</h3>
        <Table
          columns={activityColumns}
          data={userActivity}
          searchable={false}
          emptyMessage="Aucune activité"
        />
      </Card>
    </div>
  );
}

