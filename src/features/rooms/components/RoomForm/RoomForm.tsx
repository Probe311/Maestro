import { useState, useEffect } from 'react';
import { Room, RoomType, Establishment } from '../../../../shared/types';
import { RoomService } from '../../services/roomService';
import { Input, Select, NumberInput, Textarea, Checkbox, FormField, FormGroup } from '../../../../shared/components';

export interface RoomFormProps {
  room?: Room | null;
  onSubmit: () => void;
  onCancel: () => void;
}

const establishmentOptions = [
  { value: Establishment.CHATEAU_MANDAVIT, label: 'Château Mandavit' },
  { value: Establishment.LE_CASTEL, label: 'Le Castel' },
  { value: Establishment.ANCIENNE_BIBLIOTHEQUE, label: 'Ancienne bibliothèque' },
];

const roomTypeOptions = [
  { value: RoomType.CLASSROOM, label: 'Salle de cours' },
  { value: RoomType.REHEARSAL, label: 'Salle de répétition' },
  { value: RoomType.CONCERT, label: 'Salle de concert' },
  { value: RoomType.PRACTICE, label: 'Salle de pratique' },
  { value: RoomType.STORAGE, label: 'Stockage' },
];

const commonEquipment = [
  'Piano',
  'Tableau',
  'Chaises',
  'Pupitres',
  'Amplificateur',
  'Microphone',
  'Enceintes',
  'Ordinateur',
  'Projecteur',
];

export default function RoomForm({ room, onSubmit, onCancel }: RoomFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    number: '',
    establishment: Establishment.CHATEAU_MANDAVIT,
    type: RoomType.CLASSROOM,
    capacity: 10,
    equipment: [] as string[],
    equipmentText: '',
    isAvailable: true,
    notes: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (room) {
      setFormData({
        name: room.name,
        number: room.number,
        establishment: room.establishment,
        type: room.type,
        capacity: room.capacity,
        equipment: room.equipment || [],
        equipmentText: (room.equipment || []).join(', '),
        isAvailable: room.isAvailable,
        notes: room.notes || '',
      });
    }
  }, [room]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Le nom est requis';
    }

    if (!formData.number.trim()) {
      newErrors.number = 'Le numéro est requis';
    }

    if (formData.capacity < 1) {
      newErrors.capacity = 'La capacité doit être au moins de 1';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    // Convertir le texte d'équipements en tableau
    const equipment = formData.equipmentText
      .split(',')
      .map((eq) => eq.trim())
      .filter((eq) => eq.length > 0);

    const roomData = {
      name: formData.name.trim(),
      number: formData.number.trim(),
      establishment: formData.establishment,
      type: formData.type,
      capacity: formData.capacity,
      equipment,
      isAvailable: formData.isAvailable,
      notes: formData.notes.trim() || undefined,
    };

    if (room) {
      RoomService.update(room.id, roomData);
    } else {
      RoomService.create(roomData);
    }

    onSubmit();
  };

  const handleAddEquipment = (equipment: string) => {
    const current = formData.equipmentText.split(',').map((eq) => eq.trim()).filter((eq) => eq.length > 0);
    if (!current.includes(equipment)) {
      setFormData({
        ...formData,
        equipmentText: current.length > 0 ? `${formData.equipmentText}, ${equipment}` : equipment,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <FormGroup title="Informations générales" columns={2}>
        <FormField label="Nom" required error={errors.name}>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Ex: Salle 1"
          />
        </FormField>

        <FormField label="Numéro" required error={errors.number}>
          <Input
            value={formData.number}
            onChange={(e) => setFormData({ ...formData, number: e.target.value })}
            placeholder="Ex: 1, A, 101"
          />
        </FormField>
      </FormGroup>

      <FormGroup columns={2}>
        <FormField label="Établissement" required>
          <Select
            options={establishmentOptions}
            value={formData.establishment}
            onChange={(e) => setFormData({ ...formData, establishment: e.target.value as Establishment })}
          />
        </FormField>

        <FormField label="Type de salle" required>
          <Select
            options={roomTypeOptions}
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as RoomType })}
          />
        </FormField>
      </FormGroup>

      <FormGroup>
        <FormField label="Capacité (nombre de personnes)" required error={errors.capacity}>
          <NumberInput
            value={formData.capacity}
            onChange={(value) => setFormData({ ...formData, capacity: value })}
            min={1}
          />
        </FormField>
      </FormGroup>

      <FormGroup title="Équipements">
        <FormField
          label="Équipements"
          helperText="Séparez les équipements par des virgules"
        >
          <Textarea
            value={formData.equipmentText}
            onChange={(e) => setFormData({ ...formData, equipmentText: e.target.value })}
            rows={2}
            placeholder="Ex: Piano, Tableau, Chaises"
          />
        </FormField>
        <div className="mt-2">
          <p className="text-sm text-gray-600 mb-2">Équipements courants :</p>
          <div className="flex flex-wrap gap-2">
            {commonEquipment.map((eq) => (
              <button
                key={eq}
                type="button"
                onClick={() => handleAddEquipment(eq)}
                className="px-3 py-1 text-sm bg-gray-100 hover:bg-primary-100 hover:text-primary-700 rounded-lg transition-colors"
              >
                + {eq}
              </button>
            ))}
          </div>
        </div>
      </FormGroup>

      <FormGroup>
        <Checkbox
          label="Salle disponible"
          checked={formData.isAvailable}
          onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
        />
      </FormGroup>

      <FormGroup>
        <FormField label="Notes">
          <Textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={3}
            placeholder="Notes supplémentaires sur la salle..."
          />
        </FormField>
      </FormGroup>
    </form>
  );
}

