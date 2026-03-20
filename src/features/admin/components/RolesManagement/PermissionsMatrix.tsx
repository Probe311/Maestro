import { UserRole } from '../../../../shared/constants/roles';
import { Table, Badge } from '../../../../shared/components';

interface Permission {
  resource: string;
  read: boolean;
  write: boolean;
  delete: boolean;
  manage: boolean;
}

// Matrice des permissions par rôle (simulation)
const getPermissionsForRole = (role: UserRole): Permission[] => {
  const allResources = [
    'Élèves',
    'Professeurs',
    'Planning',
    'Instruments',
    'Salles',
    'Documents',
    'Inscriptions',
    'Évaluations',
    'Groupes',
    'Annonces',
    'Messages',
    'Administration',
  ];

  const permissions: Record<UserRole, Partial<Record<string, Permission>>> = {
    [UserRole.SUPERADMIN]: {},
    [UserRole.ADMIN]: {},
    [UserRole.SECRETARY]: {},
    [UserRole.DIRECTOR]: {},
    [UserRole.TEACHER]: {},
    [UserRole.STUDENT]: {},
    [UserRole.PARENT]: {},
  };

  // SUPERADMIN - Tous les droits
  allResources.forEach((resource) => {
    permissions[UserRole.SUPERADMIN][resource] = {
      resource,
      read: true,
      write: true,
      delete: true,
      manage: true,
    };
  });

  // ADMIN - Presque tous les droits sauf gestion des superadmins
  allResources.forEach((resource) => {
    if (resource === 'Administration') {
      permissions[UserRole.ADMIN][resource] = {
        resource,
        read: true,
        write: true,
        delete: false,
        manage: false,
      };
    } else {
      permissions[UserRole.ADMIN][resource] = {
        resource,
        read: true,
        write: true,
        delete: true,
        manage: true,
      };
    }
  });

  // SECRETARY - Droits limités
  ['Élèves', 'Professeurs', 'Planning', 'Instruments', 'Salles', 'Documents', 'Inscriptions'].forEach(
    (resource) => {
      permissions[UserRole.SECRETARY][resource] = {
        resource,
        read: true,
        write: true,
        delete: false,
        manage: false,
      };
    }
  );

  // DIRECTOR - Lecture complète, écriture limitée
  allResources.forEach((resource) => {
    permissions[UserRole.DIRECTOR][resource] = {
      resource,
      read: true,
      write: resource !== 'Administration',
      delete: false,
      manage: false,
    };
  });

  // TEACHER - Droits sur ses propres ressources
  ['Planning', 'Documents', 'Évaluations', 'Groupes', 'Messages'].forEach((resource) => {
    permissions[UserRole.TEACHER][resource] = {
      resource,
      read: true,
      write: true,
      delete: false,
      manage: false,
    };
  });

  // STUDENT - Lecture uniquement
  ['Planning', 'Documents', 'Évaluations', 'Messages'].forEach((resource) => {
    permissions[UserRole.STUDENT][resource] = {
      resource,
      read: true,
      write: false,
      delete: false,
      manage: false,
    };
  });

  // PARENT - Lecture uniquement
  ['Planning', 'Documents', 'Évaluations', 'Messages'].forEach((resource) => {
    permissions[UserRole.PARENT][resource] = {
      resource,
      read: true,
      write: false,
      delete: false,
      manage: false,
    };
  });

  return allResources
    .map((resource) => permissions[role][resource])
    .filter((p): p is Permission => p !== undefined);
};

interface PermissionsMatrixProps {
  role: UserRole;
}

export default function PermissionsMatrix({ role }: PermissionsMatrixProps) {
  const permissions = getPermissionsForRole(role);

  const columns = [
    {
      key: 'resource',
      label: 'Ressource',
      render: (permission: Permission) => (
        <span className="font-medium text-gray-900">{permission.resource}</span>
      ),
    },
    {
      key: 'read',
      label: 'Lecture',
      render: (permission: Permission) => (
        <Badge variant={permission.read ? 'success' : 'gray'}>
          {permission.read ? 'Oui' : 'Non'}
        </Badge>
      ),
    },
    {
      key: 'write',
      label: 'Écriture',
      render: (permission: Permission) => (
        <Badge variant={permission.write ? 'success' : 'gray'}>
          {permission.write ? 'Oui' : 'Non'}
        </Badge>
      ),
    },
    {
      key: 'delete',
      label: 'Suppression',
      render: (permission: Permission) => (
        <Badge variant={permission.delete ? 'success' : 'gray'}>
          {permission.delete ? 'Oui' : 'Non'}
        </Badge>
      ),
    },
    {
      key: 'manage',
      label: 'Gestion',
      render: (permission: Permission) => (
        <Badge variant={permission.manage ? 'success' : 'gray'}>
          {permission.manage ? 'Oui' : 'Non'}
        </Badge>
      ),
    },
  ];

  return (
    <div>
      <Table columns={columns} data={permissions} searchable={false} />
      <p className="text-sm text-gray-500 mt-4">
        <i className="fas fa-info-circle mr-2" />
        Les permissions sont définies au niveau système et ne peuvent être modifiées que par un super administrateur.
      </p>
    </div>
  );
}

