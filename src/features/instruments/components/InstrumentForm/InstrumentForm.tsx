import { useState, useEffect } from 'react';
import { Instrument, InstrumentCategory, DifficultyLevel } from '../../../../shared/types';
import { InstrumentService } from '../../services/instrumentService';
import { Button } from '../../../../shared/components/Button';

export interface InstrumentFormProps {
  instrument?: Instrument | null;
  onSubmit: () => void;
  onCancel: () => void;
  onActionsReady?: (actions: React.ReactNode) => void;
}

const categoryOptions = [
  { value: InstrumentCategory.STRINGS, label: 'Cordes' },
  { value: InstrumentCategory.WOODWIND, label: 'Bois' },
  { value: InstrumentCategory.BRASS, label: 'Cuivres' },
  { value: InstrumentCategory.PERCUSSION, label: 'Percussion' },
  { value: InstrumentCategory.KEYBOARD, label: 'Clavier' },
  { value: InstrumentCategory.MODERN, label: 'Moderne' },
];

const difficultyOptions = [
  { value: DifficultyLevel.BEGINNER, label: 'Débutant' },
  { value: DifficultyLevel.INTERMEDIATE, label: 'Intermédiaire' },
  { value: DifficultyLevel.ADVANCED, label: 'Avancé' },
  { value: DifficultyLevel.EXPERT, label: 'Expert' },
];

const iconOptions = [
  { value: 'fa-violin', label: 'Violon' },
  { value: 'fa-cello', label: 'Violoncelle' },
  { value: 'fa-bass', label: 'Contrebasse' },
  { value: 'fa-guitar', label: 'Guitare' },
  { value: 'fa-guitar-electric', label: 'Guitare électrique' },
  { value: 'fa-guitar-bass', label: 'Guitare basse' },
  { value: 'fa-piano', label: 'Piano' },
  { value: 'fa-organ', label: 'Orgue' },
  { value: 'fa-harp', label: 'Harpe' },
  { value: 'fa-flute', label: 'Flûte' },
  { value: 'fa-clarinet', label: 'Clarinette' },
  { value: 'fa-saxophone', label: 'Saxophone' },
  { value: 'fa-oboe', label: 'Hautbois' },
  { value: 'fa-trumpet', label: 'Trompette' },
  { value: 'fa-trombone', label: 'Trombone' },
  { value: 'fa-french-horn', label: 'Cor' },
  { value: 'fa-tuba', label: 'Tuba' },
  { value: 'fa-drum', label: 'Batterie/Percussion' },
  { value: 'fa-microphone', label: 'Microphone (Chant)' },
  { value: 'fa-music', label: 'Musique (générique)' },
];

export default function InstrumentForm({ instrument, onSubmit, onCancel }: InstrumentFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    category: InstrumentCategory.STRINGS,
    subcategory: '',
    icon: 'fa-music',
    description: '',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRangeMin: '',
    typicalAgeRangeMax: '',
    totalCount: 0,
    availableCount: 0,
    location: '',
    maintenanceNotes: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (instrument) {
      setFormData({
        name: instrument.name,
        category: instrument.category,
        subcategory: instrument.subcategory || '',
        icon: instrument.icon,
        description: instrument.description || '',
        difficulty: instrument.difficulty,
        typicalAgeRangeMin: instrument.typicalAgeRange?.min?.toString() || '',
        typicalAgeRangeMax: instrument.typicalAgeRange?.max?.toString() || '',
        totalCount: instrument.totalCount,
        availableCount: instrument.availableCount,
        location: instrument.location || '',
        maintenanceNotes: instrument.maintenanceNotes || '',
      });
    }
  }, [instrument]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Le nom est requis';
    }

    if (!formData.icon) {
      newErrors.icon = 'L\'icône est requise';
    }

    if (formData.totalCount < 0) {
      newErrors.totalCount = 'Le nombre total doit être positif';
    }

    if (formData.availableCount < 0) {
      newErrors.availableCount = 'Le nombre disponible doit être positif';
    }

    if (formData.availableCount > formData.totalCount) {
      newErrors.availableCount = 'Le nombre disponible ne peut pas dépasser le total';
    }

    // Validation de la tranche d'âge
    if (formData.typicalAgeRangeMin && formData.typicalAgeRangeMax) {
      const min = parseInt(formData.typicalAgeRangeMin, 10);
      const max = parseInt(formData.typicalAgeRangeMax, 10);
      if (!isNaN(min) && !isNaN(max) && min > max) {
        newErrors.typicalAgeRangeMax = 'L\'âge maximum doit être supérieur ou égal à l\'âge minimum';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const instrumentData = {
      name: formData.name.trim(),
      category: formData.category,
      subcategory: formData.subcategory.trim() || undefined,
      icon: formData.icon,
      description: formData.description.trim() || undefined,
      difficulty: formData.difficulty,
      typicalAgeRange:
        formData.typicalAgeRangeMin && formData.typicalAgeRangeMax
          ? {
              min: parseInt(formData.typicalAgeRangeMin, 10) || 0,
              max: parseInt(formData.typicalAgeRangeMax, 10) || 0,
            }
          : undefined,
      totalCount: formData.totalCount,
      availableCount: formData.availableCount,
      location: formData.location.trim() || undefined,
      maintenanceNotes: formData.maintenanceNotes.trim() || undefined,
    };

    if (instrument) {
      InstrumentService.update(instrument.id, instrumentData);
    } else {
      InstrumentService.create(instrumentData);
    }

    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Nom */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
          Nom de l'instrument <span className="text-error-500">*</span>
        </label>
        <input
          id="name"
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
            errors.name ? 'border-error-500' : 'border-gray-300'
          }`}
          placeholder="Ex: Violon, Piano, Guitare..."
        />
        {errors.name && <p className="mt-1 text-sm text-error-500">{errors.name}</p>}
      </div>

      {/* Catégorie et Sous-catégorie */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
            Catégorie <span className="text-error-500">*</span>
          </label>
          <select
            id="category"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value as InstrumentCategory })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            {categoryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="subcategory" className="block text-sm font-medium text-gray-700 mb-2">
            Sous-catégorie
          </label>
          <input
            id="subcategory"
            type="text"
            value={formData.subcategory}
            onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder="Ex: Cordes frottées, Cordes pincées..."
          />
        </div>
      </div>

      {/* Icône */}
      <div>
        <label htmlFor="icon" className="block text-sm font-medium text-gray-700 mb-2">
          Icône Font Awesome <span className="text-error-500">*</span>
        </label>
        <select
          id="icon"
          value={formData.icon}
          onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
            errors.icon ? 'border-error-500' : 'border-gray-300'
          }`}
        >
          {iconOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {errors.icon && <p className="mt-1 text-sm text-error-500">{errors.icon}</p>}
        <div className="mt-2 flex items-center gap-2">
          <span className="text-sm text-gray-600">Aperçu:</span>
          <i className={`fas ${formData.icon} text-primary-600 text-2xl`} />
        </div>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder="Description de l'instrument..."
        />
      </div>

      {/* Difficulté et Tranche d'âge */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="difficulty" className="block text-sm font-medium text-gray-700 mb-2">
            Niveau de difficulté
          </label>
          <select
            id="difficulty"
            value={formData.difficulty}
            onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as DifficultyLevel })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            {difficultyOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="ageMin" className="block text-sm font-medium text-gray-700 mb-2">
            Âge minimum
          </label>
          <input
            id="ageMin"
            type="number"
            min="0"
            value={formData.typicalAgeRangeMin}
            onChange={(e) => setFormData({ ...formData, typicalAgeRangeMin: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder="Ex: 5"
          />
        </div>

        <div>
          <label htmlFor="ageMax" className="block text-sm font-medium text-gray-700 mb-2">
            Âge maximum
          </label>
          <input
            id="ageMax"
            type="number"
            min="0"
            value={formData.typicalAgeRangeMax}
            onChange={(e) => setFormData({ ...formData, typicalAgeRangeMax: e.target.value })}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
              errors.typicalAgeRangeMax ? 'border-error-500' : 'border-gray-300'
            }`}
            placeholder="Ex: 99"
          />
          {errors.typicalAgeRangeMax && (
            <p className="mt-1 text-sm text-error-500">{errors.typicalAgeRangeMax}</p>
          )}
        </div>
      </div>

      {/* Stock */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="totalCount" className="block text-sm font-medium text-gray-700 mb-2">
            Nombre total <span className="text-error-500">*</span>
          </label>
          <input
            id="totalCount"
            type="number"
            min="0"
            value={formData.totalCount}
            onChange={(e) => setFormData({ ...formData, totalCount: parseInt(e.target.value) || 0 })}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
              errors.totalCount ? 'border-error-500' : 'border-gray-300'
            }`}
          />
          {errors.totalCount && <p className="mt-1 text-sm text-error-500">{errors.totalCount}</p>}
        </div>

        <div>
          <label htmlFor="availableCount" className="block text-sm font-medium text-gray-700 mb-2">
            Nombre disponible <span className="text-error-500">*</span>
          </label>
          <input
            id="availableCount"
            type="number"
            min="0"
            max={formData.totalCount}
            value={formData.availableCount}
            onChange={(e) => setFormData({ ...formData, availableCount: parseInt(e.target.value) || 0 })}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
              errors.availableCount ? 'border-error-500' : 'border-gray-300'
            }`}
          />
          {errors.availableCount && (
            <p className="mt-1 text-sm text-error-500">{errors.availableCount}</p>
          )}
        </div>
      </div>

      {/* Localisation */}
      <div>
        <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
          Localisation
        </label>
        <input
          id="location"
          type="text"
          value={formData.location}
          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder="Ex: Stockage A, Salle Piano 1..."
        />
      </div>

      {/* Notes de maintenance */}
      <div>
        <label htmlFor="maintenanceNotes" className="block text-sm font-medium text-gray-700 mb-2">
          Notes de maintenance
        </label>
        <textarea
          id="maintenanceNotes"
          value={formData.maintenanceNotes}
          onChange={(e) => setFormData({ ...formData, maintenanceNotes: e.target.value })}
          rows={2}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder="Notes sur la maintenance de l'instrument..."
        />
      </div>

    </form>
  );
}

