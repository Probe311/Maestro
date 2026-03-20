import { useState, useMemo } from 'react';
import { User } from '../../../../shared/types';
import { UserRole, ROLE_LABELS } from '../../../../shared/constants/roles';
import { UserManagementService } from '../../services/userManagementService';
import { Button, Table, Badge, ConfirmDialog, EmptyState } from '../../../../shared/components';
import { useToast } from '../../../../shared/components/Toast';
import UserForm from './UserForm';

export default function UsersList() {
  const [users, setUsers] = useState<User[]>(() => UserManagementService.getAll());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; user: User | null }>({
    isOpen: false,
    user: null,
  });
  const toast = useToast();

  const filteredUsers = useMemo(() => {
    let filtered = users;

    if (searchQuery) {
      filtered = UserManagementService.search(searchQuery);
    }

    if (selectedRole !== 'all') {
      filtered = filtered.filter((u) => u.role === selectedRole);
    }

    if (selectedStatus !== 'all') {
      filtered = filtered.filter((u) => 
        selectedStatus === 'active' ? u.isActive : !u.isActive
      );
    }

    return filtered;
  }, [users, searchQuery, selectedRole, selectedStatus]);

  const handleRefresh = () => {
    setUsers(UserManagementService.getAll());
  };

  const handleCreate = () => {
    setEditingUser(null);
    setIsFormOpen(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setIsFormOpen(true);
  };

  const handleDelete = (user: User) => {
    setDeleteConfirm({ isOpen: true, user });
  };

  const confirmDelete = () => {
    if (deleteConfirm.user) {
      try {
        UserManagementService.delete(deleteConfirm.user.id);
        toast.success('Utilisateur supprimé avec succès');
        handleRefresh();
      } catch (error) {
        toast.error('Erreur lors de la suppression');
      }
    }
    setDeleteConfirm({ isOpen: false, user: null });
  };

  const handleToggleActive = (user: User) => {
    try {
      UserManagementService.toggleActive(user.id);
      toast.success(
        user.isActive ? 'Utilisateur désactivé' : 'Utilisateur activé'
      );
      handleRefresh();
    } catch (error) {
      toast.error('Erreur lors de la modification');
    }
  };

  const handleFormSubmit = () => {
    setIsFormOpen(false);
    setEditingUser(null);
    handleRefresh();
  };

  const columns = [
    {
      key: 'name',
      label: 'Nom',
      render: (user: User) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
            {user.firstName[0]}{user.lastName[0]}
          </div>
          <div>
            <div className="font-medium text-gray-900">
              {user.firstName} {user.lastName}
            </div>
            <div className="text-sm text-gray-500">{user.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Rôle',
      render: (user: User) => (
        <Badge
          variant={user.role === UserRole.ADMIN || user.role === UserRole.SUPERADMIN ? 'error' : 'info'}
        >
          {ROLE_LABELS[user.role]}
        </Badge>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      render: (user: User) => (
        <Badge variant={user.isActive ? 'success' : 'warning'}>
          {user.isActive ? 'Actif' : 'Inactif'}
        </Badge>
      ),
    },
    {
      key: 'phone',
      label: 'Téléphone',
      render: (user: User) => user.phone || '-',
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (user: User) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEdit(user)}
            title="Modifier"
          >
            <i className="fas fa-edit" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleToggleActive(user)}
            title={user.isActive ? 'Désactiver' : 'Activer'}
          >
            <i className={`fas ${user.isActive ? 'fa-ban' : 'fa-check'}`} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            variant="danger"
            onClick={() => handleDelete(user)}
            title="Supprimer"
          >
            <i className="fas fa-trash" />
          </Button>
        </div>
      ),
    },
  ];

  const roleOptions = [
    { value: 'all', label: 'Tous les rôles' },
    ...Object.values(UserRole).map((role) => ({
      value: role,
      label: ROLE_LABELS[role],
    })),
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Gestion des utilisateurs</h2>
        <Button onClick={handleCreate}>
          <i className="fas fa-plus mr-2" />
          Nouvel utilisateur
        </Button>
      </div>

      {/* Filtres */}
      <div className="card p-5 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Recherche
            </label>
            <input
              type="text"
              placeholder="Nom, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-modern w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rôle
            </label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="input-modern w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            >
              {roleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Statut
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="input-modern w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            >
              <option value="all">Tous les statuts</option>
              <option value="active">Actifs</option>
              <option value="inactive">Inactifs</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      {filteredUsers.length === 0 ? (
        <EmptyState
          icon="fa-users"
          title="Aucun utilisateur trouvé"
          description="Aucun utilisateur ne correspond à vos critères de recherche."
        />
      ) : (
        <Table
          columns={columns}
          data={filteredUsers}
          searchable={false}
          emptyMessage="Aucun utilisateur"
        />
      )}

      {/* Formulaire */}
      <UserForm
        user={editingUser}
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingUser(null);
        }}
        onSubmit={handleFormSubmit}
      />

      {/* Confirmation suppression */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, user: null })}
        onConfirm={confirmDelete}
        title="Supprimer l'utilisateur"
        message={`Êtes-vous sûr de vouloir supprimer l'utilisateur ${deleteConfirm.user?.firstName} ${deleteConfirm.user?.lastName} ? Cette action est irréversible.`}
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        variant="danger"
      />
    </div>
  );
}

