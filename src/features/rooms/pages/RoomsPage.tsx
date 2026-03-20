import { useState, useEffect } from 'react';
import { Room } from '../../../shared/types';
import { RoomService } from '../services/roomService';
import { RoomList } from '../components/RoomList';
import { Button, Modal, FormActionsCompact, LoadingState, useToast } from '../../../shared/components';
import { RoomForm } from '../components/RoomForm';

export default function RoomsPage() {
  const toast = useToast();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);

  const loadRooms = () => {
    setIsLoading(true);
    const data = RoomService.getAll();
    setRooms(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const handleCreate = () => {
    setEditingRoom(null);
    setIsFormOpen(true);
  };

  const handleEdit = (room: Room) => {
    setEditingRoom(room);
    setIsFormOpen(true);
  };

  const handleDelete = (room: Room) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer la salle "${room.name}" ?`)) {
      const success = RoomService.delete(room.id);
      if (success) {
        toast.success('Salle supprimée avec succès');
        loadRooms();
      } else {
        toast.error('Erreur lors de la suppression de la salle');
      }
    }
  };

  const handleFormSubmit = () => {
    setIsFormOpen(false);
    setEditingRoom(null);
    toast.success(editingRoom ? 'Salle modifiée avec succès' : 'Salle créée avec succès');
    loadRooms();
  };

  const handleFormCancel = () => {
    setIsFormOpen(false);
    setEditingRoom(null);
  };

  if (isLoading) {
    return <LoadingState text="Chargement des salles..." size="md" />;
  }

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Gestion des Salles</h1>
            <p className="text-gray-600 text-lg">
              Gérez le catalogue complet des salles du conservatoire
            </p>
          </div>
          <Button variant="primary" icon="fa-plus" onClick={handleCreate}>
            Ajouter une salle
          </Button>
        </div>
      </div>

      <RoomList
        rooms={rooms}
        onRefresh={loadRooms}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Modal de création/édition */}
      <Modal
        isOpen={isFormOpen}
        onClose={handleFormCancel}
        title={editingRoom ? 'Modifier la salle' : 'Nouvelle salle'}
        size="lg"
        headerActions={
          <FormActionsCompact
            onCancel={handleFormCancel}
            onSubmit={handleFormSubmit}
            submitLabel={editingRoom ? 'Modifier' : 'Créer'}
            cancelLabel="Annuler"
          />
        }
      >
        <div className="modal-content">
          <RoomForm
            room={editingRoom}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
          />
        </div>
      </Modal>
    </div>
  );
}

