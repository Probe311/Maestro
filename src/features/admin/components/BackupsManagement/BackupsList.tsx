import { useState, useEffect } from 'react';
import { Backup } from '../../types/admin';
import { AdminService } from '../../services/adminService';
import { Table, Badge, Button, ConfirmDialog } from '../../../../shared/components';
import { FormattedDate } from '../../../../shared/components';
import { useToast } from '../../../../shared/components/Toast';

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

export default function BackupsList() {
  const [backups, setBackups] = useState<Backup[]>([]);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; backup: Backup | null }>({
    isOpen: false,
    backup: null,
  });
  const toast = useToast();

  useEffect(() => {
    loadBackups();
  }, []);

  const loadBackups = () => {
    setBackups(AdminService.getBackups());
  };

  const handleCreateBackup = () => {
    try {
      const backup = AdminService.createBackup(
        `Sauvegarde ${new Date().toLocaleString('fr-FR')}`,
        'manual',
        'current-user-id' // En production, utiliser l'ID de l'utilisateur connecté
      );
      
      // Simuler le processus de sauvegarde
      setTimeout(() => {
        AdminService.updateBackupStatus(backup.id, 'in_progress');
        loadBackups();
        
        setTimeout(() => {
          AdminService.updateBackupStatus(backup.id, 'completed', 1024 * 1024 * 50); // 50 MB
          loadBackups();
          toast.success('Sauvegarde créée avec succès');
        }, 2000);
      }, 500);
      
      loadBackups();
    } catch (error) {
      toast.error('Erreur lors de la création de la sauvegarde');
    }
  };

  const handleDelete = (backup: Backup) => {
    setDeleteConfirm({ isOpen: true, backup });
  };

  const confirmDelete = () => {
    if (deleteConfirm.backup) {
      try {
        AdminService.deleteBackup(deleteConfirm.backup.id);
        toast.success('Sauvegarde supprimée avec succès');
        loadBackups();
      } catch (error) {
        toast.error('Erreur lors de la suppression');
      }
    }
    setDeleteConfirm({ isOpen: false, backup: null });
  };

  const getStatusColor = (status: Backup['status']) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'in_progress':
        return 'info';
      case 'failed':
        return 'error';
      default:
        return 'warning';
    }
  };

  const getTypeLabel = (type: Backup['type']) => {
    switch (type) {
      case 'full':
        return 'Complète';
      case 'incremental':
        return 'Incrémentale';
      case 'manual':
        return 'Manuelle';
      default:
        return type;
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Nom',
      render: (backup: Backup) => (
        <div>
          <div className="font-medium text-gray-900">{backup.name}</div>
          <div className="text-sm text-gray-500 mt-1">
            <FormattedDate date={backup.createdAt} format="dd/MM/yyyy HH:mm" />
          </div>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      render: (backup: Backup) => (
        <Badge variant="gray">{getTypeLabel(backup.type)}</Badge>
      ),
    },
    {
      key: 'size',
      label: 'Taille',
      render: (backup: Backup) => (
        <span className="text-gray-700">{formatFileSize(backup.size)}</span>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      render: (backup: Backup) => (
        <Badge variant={getStatusColor(backup.status)}>
          {backup.status === 'completed' && 'Terminée'}
          {backup.status === 'in_progress' && 'En cours'}
          {backup.status === 'pending' && 'En attente'}
          {backup.status === 'failed' && 'Échouée'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (backup: Backup) => (
        <div className="flex items-center gap-2">
          {backup.status === 'completed' && (
            <Button variant="ghost" size="sm" title="Télécharger">
              <i className="fas fa-download" />
            </Button>
          )}
          <Button
            variant="danger"
            size="sm"
            onClick={() => handleDelete(backup)}
            title="Supprimer"
          >
            <i className="fas fa-trash" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Gestion des sauvegardes</h2>
        <Button onClick={handleCreateBackup}>
          <i className="fas fa-plus mr-2" />
          Créer une sauvegarde
        </Button>
      </div>

      <Table
        columns={columns}
        data={backups}
        searchable={false}
        emptyMessage="Aucune sauvegarde"
      />

      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, backup: null })}
        onConfirm={confirmDelete}
        title="Supprimer la sauvegarde"
        message={`Êtes-vous sûr de vouloir supprimer la sauvegarde "${deleteConfirm.backup?.name}" ? Cette action est irréversible.`}
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        variant="danger"
      />
    </div>
  );
}

