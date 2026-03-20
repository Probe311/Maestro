import { useState } from 'react';
import { PageHeader, Tabs } from '@/shared/components';
import UsersList from '../components/UsersManagement/UsersList';
import RolesList from '../components/RolesManagement/RolesList';
import SettingsForm from '../components/SystemSettings/SettingsForm';
import LogsViewer from '../components/SystemLogs/LogsViewer';
import BackupsList from '../components/BackupsManagement/BackupsList';
import MetricsDashboard from '../components/SystemMetrics/MetricsDashboard';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('users');

  const tabs = [
    {
      id: 'users',
      label: 'Utilisateurs',
      icon: 'fa-users',
      content: <UsersList />,
    },
    {
      id: 'roles',
      label: 'Rôles & Permissions',
      icon: 'fa-user-shield',
      content: <RolesList />,
    },
    {
      id: 'settings',
      label: 'Paramètres',
      icon: 'fa-cog',
      content: <SettingsForm />,
    },
    {
      id: 'logs',
      label: 'Logs',
      icon: 'fa-file-alt',
      content: <LogsViewer />,
    },
    {
      id: 'backups',
      label: 'Sauvegardes',
      icon: 'fa-database',
      content: <BackupsList />,
    },
    {
      id: 'metrics',
      label: 'Métriques',
      icon: 'fa-chart-line',
      content: <MetricsDashboard />,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Administration"
        subtitle="Gestion complète du système et des utilisateurs"
      />
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
    </div>
  );
}

