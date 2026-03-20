import { useState, useEffect } from 'react';
import { Group, Rehearsal, Room, Teacher } from '../../../../shared/types';
import { RehearsalService } from '../../services/rehearsalService';
import { GroupService } from '../../services/groupService';
import { RoomService } from '../../../rooms/services/roomService';
import { TeacherService } from '../../../teachers/services/teacherService';
import { Modal, Button, FormField, Select, Textarea } from '../../../../shared/components';
import { useToast } from '../../../../shared/components/Toast';
import { format } from 'date-fns';

export interface RehearsalSchedulerProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
  onSuccess?: () => void;
}

export default function RehearsalScheduler({
  isOpen,
  onClose,
  groupId,
  onSuccess,
}: RehearsalSchedulerProps) {
  const toast = useToast();
  const [group, setGroup] = useState<Group | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startTime: '',
    endTime: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    roomId: '',
    conductorId: '',
    notes: '',
  });

  useEffect(() => {
    if (isOpen && groupId) {
      loadData();
    }
  }, [isOpen, groupId]);

  const loadData = () => {
    const groupData = GroupService.getById(groupId);
    if (!groupData) {
      toast.error('Groupe introuvable');
      onClose();
      return;
    }

    setGroup(groupData);
    const allRooms = RoomService.getAll();
    const allTeachers = TeacherService.getAll();
    setRooms(allRooms);
    setTeachers(allTeachers);

    // Pré-remplir avec le chef d'orchestre du groupe
    if (groupData.conductorId) {
      setFormData(prev => ({ ...prev, conductorId: groupData.conductorId }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.startTime || !formData.endTime || !formData.conductorId) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (!group) return;

    setIsCreating(true);
    try {
      const startDateTime = new Date(`${formData.date}T${formData.startTime}`);
      const endDateTime = new Date(`${formData.date}T${formData.endTime}`);

      if (endDateTime <= startDateTime) {
        toast.error('L\'heure de fin doit être après l\'heure de début');
        setIsCreating(false);
        return;
      }

      RehearsalService.create({
        groupId: group.id,
        title: formData.title,
        description: formData.description || undefined,
        startTime: startDateTime,
        endTime: endDateTime,
        roomId: formData.roomId || undefined,
        conductorId: formData.conductorId,
        notes: formData.notes || undefined,
      });

      toast.success('Répétition créée avec succès');
      setFormData({
        title: '',
        description: '',
        startTime: '',
        endTime: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        roomId: '',
        conductorId: group.conductorId,
        notes: '',
      });
      setIsCreating(false);
      onSuccess?.();
      onClose();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la création de la répétition';
      toast.error(errorMessage);
      setIsCreating(false);
    }
  };

  if (!group) {
    return null;
  }

  const roomOptions = rooms.map(r => ({
    value: r.id,
    label: `${r.name} (${r.establishment})`,
  }));

  const teacherOptions = teachers.map(t => ({
    value: t.id,
    label: `${t.firstName} ${t.lastName}`,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Planifier une répétition"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Titre" required>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className="input"
              placeholder="Ex: Répétition générale"
              required
            />
          </FormField>

          <FormField label="Date" required>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              className="input"
              required
            />
          </FormField>

          <FormField label="Heure de début" required>
            <input
              type="time"
              value={formData.startTime}
              onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
              className="input"
              required
            />
          </FormField>

          <FormField label="Heure de fin" required>
            <input
              type="time"
              value={formData.endTime}
              onChange={(e) => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
              className="input"
              required
            />
          </FormField>

          <FormField label="Chef d'orchestre" required>
            <Select
              value={formData.conductorId}
              onChange={(value) => setFormData(prev => ({ ...prev, conductorId: value }))}
              options={[
                { value: '', label: 'Sélectionner un chef' },
                ...teacherOptions,
              ]}
            />
          </FormField>

          <FormField label="Salle">
            <Select
              value={formData.roomId}
              onChange={(value) => setFormData(prev => ({ ...prev, roomId: value }))}
              options={[
                { value: '', label: 'Aucune salle' },
                ...roomOptions,
              ]}
            />
          </FormField>
        </div>

        <FormField label="Description">
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Description de la répétition..."
            rows={3}
          />
        </FormField>

        <FormField label="Notes">
          <Textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            placeholder="Notes internes..."
            rows={2}
          />
        </FormField>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button variant="outline" onClick={onClose} disabled={isCreating}>
            Annuler
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={isCreating}
            loading={isCreating}
          >
            Créer la répétition
          </Button>
        </div>
      </form>
    </Modal>
  );
}

