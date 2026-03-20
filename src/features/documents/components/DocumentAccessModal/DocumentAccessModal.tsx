import { useState, useEffect } from 'react';
import { Document, DocumentAccess, DocumentPermission, UserRole } from '../../../../shared/types';
import { Modal, Button } from '../../../../shared/components';
import { DocumentService } from '../../services/documentService';
import { useAuthStore } from '../../../../shared/store/authStore';

export interface DocumentAccessModalProps {
  document: Document | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate?: () => void;
}

const roleOptions = [
  { value: UserRole.ADMIN, label: 'Administrateur' },
  { value: UserRole.TEACHER, label: 'Enseignant' },
  { value: UserRole.STUDENT, label: 'Étudiant' },
  { value: UserRole.PARENT, label: 'Usager' },
  { value: UserRole.SECRETARY, label: 'Secrétaire' },
  { value: UserRole.DIRECTOR, label: 'Directeur' },
];

const permissionOptions = [
  { value: DocumentPermission.READ, label: 'Lecture' },
  { value: DocumentPermission.WRITE, label: 'Écriture' },
  { value: DocumentPermission.DELETE, label: 'Suppression' },
];

export default function DocumentAccessModal({
  document,
  isOpen,
  onClose,
  onUpdate,
}: DocumentAccessModalProps) {
  const { user } = useAuthStore();
  const [accessRights, setAccessRights] = useState<DocumentAccess[]>([]);
  const [newAccess, setNewAccess] = useState<Partial<DocumentAccess>>({
    role: UserRole.STUDENT,
    permission: DocumentPermission.READ,
  });

  useEffect(() => {
    if (document) {
      setAccessRights(document.accessRights || []);
    }
  }, [document]);

  const handleAddAccess = () => {
    if (!document || !newAccess.role || !newAccess.permission) return;

    const access: DocumentAccess = {
      id: Math.random().toString(36).substring(2, 15),
      documentId: document.id,
      role: newAccess.role,
      userId: newAccess.userId,
      permission: newAccess.permission,
    };

    setAccessRights([...accessRights, access]);
    setNewAccess({
      role: UserRole.STUDENT,
      permission: DocumentPermission.READ,
    });
  };

  const handleRemoveAccess = (accessId: string) => {
    setAccessRights(accessRights.filter((a) => a.id !== accessId));
  };

  const handleSave = () => {
    if (!document) return;

    DocumentService.update(document.id, {
      accessRights,
    });

    if (onUpdate) {
      onUpdate();
    }
    onClose();
  };

  if (!document) return null;

  const canManageAccess = user?.role === UserRole.ADMIN || user?.role === UserRole.SUPERADMIN;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Gestion des droits d'accès"
      size="lg"
    >
      <div className="space-y-6">
        {/* Informations du document */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-900 mb-2">{document.title}</h3>
          <p className="text-sm text-gray-600">
            Définissez qui peut accéder à ce document et avec quels droits.
          </p>
        </div>

        {/* Liste des droits actuels */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3">Droits d'accès actuels</h4>
          {accessRights.length === 0 ? (
            <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
              <i className="fas fa-lock text-3xl mb-2 opacity-50" />
              <p>Aucun droit d'accès défini</p>
            </div>
          ) : (
            <div className="space-y-2">
              {accessRights.map((access) => (
                <div
                  key={access.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <i className="fas fa-user-shield text-primary-500" />
                    <div>
                      <p className="font-medium text-gray-900">
                        {access.role
                          ? roleOptions.find((r) => r.value === access.role)?.label
                          : access.userId
                          ? `Utilisateur ${access.userId}`
                          : 'Utilisateur spécifique'}
                      </p>
                      <p className="text-sm text-gray-600">
                        {permissionOptions.find((p) => p.value === access.permission)?.label}
                      </p>
                    </div>
                  </div>
                  {canManageAccess && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRemoveAccess(access.id)}
                      icon="fa-trash"
                    >
                      Supprimer
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ajouter un nouveau droit */}
        {canManageAccess && (
          <div className="border-t border-gray-200 pt-4">
            <h4 className="font-medium text-gray-900 mb-3">Ajouter un droit d'accès</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rôle
                </label>
                <select
                  value={newAccess.role || ''}
                  onChange={(e) =>
                    setNewAccess({
                      ...newAccess,
                      role: e.target.value as UserRole,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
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
                  Permission
                </label>
                <select
                  value={newAccess.permission || ''}
                  onChange={(e) =>
                    setNewAccess({
                      ...newAccess,
                      permission: e.target.value as DocumentPermission,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  {permissionOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <Button
                  variant="primary"
                  onClick={handleAddAccess}
                  icon="fa-plus"
                  className="w-full"
                >
                  Ajouter
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <Button variant="outline" onClick={onClose}>
            Annuler
          </Button>
          {canManageAccess && (
            <Button variant="primary" onClick={handleSave} icon="fa-save">
              Enregistrer
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}

