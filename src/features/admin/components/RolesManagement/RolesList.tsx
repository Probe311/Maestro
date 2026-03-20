import { useState } from 'react';
import { UserRole, ROLE_LABELS, ROLE_COLORS } from '../../../../shared/constants/roles';
import { UserManagementService } from '../../services/userManagementService';
import { Card, StatItem } from '../../../../shared/components';
import PermissionsMatrix from './PermissionsMatrix';

export default function RolesList() {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const statistics = UserManagementService.getStatistics();

  const roleStats = Object.values(UserRole).map((role) => ({
    role,
    label: ROLE_LABELS[role],
    count: statistics.byRole[role] || 0,
    color: ROLE_COLORS[role],
  }));

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Gestion des rôles</h2>
        <p className="text-gray-600">
          Consultez la répartition des utilisateurs par rôle et leurs permissions.
        </p>
      </div>

      {/* Statistiques globales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatItem
          label="Total utilisateurs"
          value={statistics.total}
          icon="fa-users"
        />
        <StatItem
          label="Utilisateurs actifs"
          value={statistics.active}
          icon="fa-user-check"
        />
        <StatItem
          label="Utilisateurs inactifs"
          value={statistics.inactive}
          icon="fa-user-slash"
        />
      </div>

      {/* Liste des rôles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {roleStats.map((roleStat) => (
          <Card
            key={roleStat.role}
            className={`cursor-pointer transition-all ${
              selectedRole === roleStat.role
                ? 'ring-2 ring-primary-500 shadow-lg'
                : 'hover:shadow-md'
            }`}
            onClick={() => setSelectedRole(roleStat.role)}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {roleStat.label}
                </h3>
                <p className="text-3xl font-bold text-primary-600 mt-2">
                  {roleStat.count}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {roleStat.count === 1 ? 'utilisateur' : 'utilisateurs'}
                </p>
              </div>
              <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-200 rounded-xl flex items-center justify-center">
                <i className="fas fa-user-shield text-2xl text-primary-600" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Matrice des permissions */}
      {selectedRole && (
        <Card>
          <h3 className="text-xl font-semibold mb-4">
            Permissions pour : {ROLE_LABELS[selectedRole]}
          </h3>
          <PermissionsMatrix role={selectedRole} />
        </Card>
      )}
    </div>
  );
}

