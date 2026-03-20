import { useState, useEffect } from 'react';
import { Teacher, ContractType, UserRole } from '../../../../shared/types';
import { TeacherService } from '../../services/teacherService';
import { Instrument } from '../../../../shared/types';
import { InstrumentService } from '../../../instruments/services/instrumentService';
import { Button } from '../../../../shared/components/Button';
import { getInstrumentIconClass } from '../../../../shared/utils/instrumentIconUtils';

export interface TeacherFormProps {
  teacher?: Teacher | null;
  onSubmit: () => void;
  onCancel: () => void;
  showOnlyPersonal?: boolean; // Pour n'afficher que la section personnelle dans l'onglet
}


const contractOptions = [
  { value: ContractType.PERMANENT, label: 'Permanent' },
  { value: ContractType.TEMPORARY, label: 'Temporaire' },
  { value: ContractType.PART_TIME, label: 'Temps partiel' },
  { value: ContractType.VOLUNTEER, label: 'Bénévole' },
];

export default function TeacherForm({ teacher, onSubmit, onCancel, showOnlyPersonal = false }: TeacherFormProps) {
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    contractType: ContractType.PERMANENT,
    hourlyRate: '',
    hireDate: new Date().toISOString().split('T')[0],
    weeklyHours: 20,
    selectedInstruments: [] as string[],
    street: '',
    city: '',
    postalCode: '',
    country: 'France',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    // Charger les instruments disponibles
    const allInstruments = InstrumentService.getAll();
    setInstruments(allInstruments);
  }, []);

  useEffect(() => {
    if (teacher) {
      setFormData({
        firstName: teacher.firstName,
        lastName: teacher.lastName,
        email: teacher.email,
        phone: teacher.phone || '',
        contractType: teacher.contractType,
        hourlyRate: teacher.hourlyRate?.toString() || '',
        hireDate: teacher.hireDate ? new Date(teacher.hireDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        weeklyHours: teacher.workingHours?.weeklyHours || 20,
        selectedInstruments: teacher.instruments,
        street: teacher.address?.street || '',
        city: teacher.address?.city || '',
        postalCode: teacher.address?.postalCode || '',
        country: teacher.address?.country || 'France',
      });
    }
  }, [teacher]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'Le prénom est requis';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Le nom est requis';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'L\'email est requis';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'L\'email n\'est pas valide';
    }


    // Validation de la date d'embauche
    if (formData.hireDate) {
      const hireDate = new Date(formData.hireDate);
      if (isNaN(hireDate.getTime())) {
        newErrors.hireDate = 'La date d\'embauche n\'est pas valide';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const teacherData = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim() || undefined,
      contractType: formData.contractType,
      hourlyRate: formData.hourlyRate ? (isNaN(parseFloat(formData.hourlyRate)) ? undefined : parseFloat(formData.hourlyRate)) : undefined,
      hireDate: new Date(formData.hireDate),
      instruments: formData.selectedInstruments,
      workingHours: {
        weeklyHours: formData.weeklyHours,
        schedule: teacher?.workingHours?.schedule || {},
      },
      address: formData.street || formData.city || formData.postalCode
        ? {
            street: formData.street.trim(),
            city: formData.city.trim(),
            postalCode: formData.postalCode.trim(),
            country: formData.country.trim(),
          }
        : undefined,
      role: UserRole.TEACHER,
      password: 'teacher123', // En production, générer un mot de passe sécurisé
      isActive: true,
    };

    if (teacher) {
      TeacherService.update(teacher.id, teacherData);
    } else {
      TeacherService.create({
        ...teacherData,
        responsibilities: [],
        courses: [],
        absences: [],
      });
    }

    onSubmit();
  };

  const toggleInstrument = (instrumentId: string) => {
    setFormData((prev) => ({
      ...prev,
      selectedInstruments: prev.selectedInstruments.includes(instrumentId)
        ? prev.selectedInstruments.filter((id) => id !== instrumentId)
        : [...prev.selectedInstruments, instrumentId],
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Informations personnelles */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations personnelles</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
              Prénom <span className="text-error-500">*</span>
            </label>
            <input
              id="firstName"
              type="text"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                errors.firstName ? 'border-error-500' : 'border-gray-300'
              }`}
            />
            {errors.firstName && <p className="mt-1 text-sm text-error-500">{errors.firstName}</p>}
          </div>

          <div>
            <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
              Nom <span className="text-error-500">*</span>
            </label>
            <input
              id="lastName"
              type="text"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                errors.lastName ? 'border-error-500' : 'border-gray-300'
              }`}
            />
            {errors.lastName && <p className="mt-1 text-sm text-error-500">{errors.lastName}</p>}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email <span className="text-error-500">*</span>
            </label>
            <input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                errors.email ? 'border-error-500' : 'border-gray-300'
              }`}
            />
            {errors.email && <p className="mt-1 text-sm text-error-500">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
              Téléphone
            </label>
            <input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
        </div>
      </div>

      {/* Adresse */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Adresse</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="street" className="block text-sm font-medium text-gray-700 mb-2">
              Rue
            </label>
            <input
              id="street"
              type="text"
              value={formData.street}
              onChange={(e) => setFormData({ ...formData, street: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div>
            <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-2">
              Ville
            </label>
            <input
              id="city"
              type="text"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div>
            <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700 mb-2">
              Code postal
            </label>
            <input
              id="postalCode"
              type="text"
              value={formData.postalCode}
              onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div>
            <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-2">
              Pays
            </label>
            <input
              id="country"
              type="text"
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
        </div>
      </div>

      {!showOnlyPersonal && (
        <>
          {/* Informations professionnelles */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations professionnelles</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contractType" className="block text-sm font-medium text-gray-700 mb-2">
                  Type de contrat <span className="text-error-500">*</span>
                </label>
                <select
                  id="contractType"
                  value={formData.contractType}
                  onChange={(e) => setFormData({ ...formData, contractType: e.target.value as ContractType })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  {contractOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="hireDate" className="block text-sm font-medium text-gray-700 mb-2">
                  Date d'embauche
                </label>
                <input
                  id="hireDate"
                  type="date"
                  value={formData.hireDate}
                  onChange={(e) => setFormData({ ...formData, hireDate: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                    errors.hireDate ? 'border-error-500' : 'border-gray-300'
                  }`}
                />
                {errors.hireDate && <p className="mt-1 text-sm text-error-500">{errors.hireDate}</p>}
              </div>

              <div>
                <label htmlFor="weeklyHours" className="block text-sm font-medium text-gray-700 mb-2">
                  Heures par semaine
                </label>
                <input
                  id="weeklyHours"
                  type="number"
                  min="0"
                  max="40"
                  value={formData.weeklyHours}
                  onChange={(e) => setFormData({ ...formData, weeklyHours: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label htmlFor="hourlyRate" className="block text-sm font-medium text-gray-700 mb-2">
                  Taux horaire (€)
                </label>
                <input
                  id="hourlyRate"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.hourlyRate}
                  onChange={(e) => setFormData({ ...formData, hourlyRate: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Ex: 50.00"
                />
              </div>
            </div>
          </div>

          {/* Instruments */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Instruments enseignés <span className="text-error-500">*</span>
            </h3>
            {errors.instruments && (
              <p className="mb-2 text-sm text-error-500">{errors.instruments}</p>
            )}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {instruments.map((instrument) => (
                <label
                  key={instrument.id}
                  className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-colors ${
                    formData.selectedInstruments.includes(instrument.id)
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.selectedInstruments.includes(instrument.id)}
                    onChange={() => toggleInstrument(instrument.id)}
                    className="rounded"
                  />
                  <i className={`${getInstrumentIconClass(instrument.icon)} ${instrument.icon} text-primary-500`} />
                  <span className="text-sm font-medium">{instrument.name}</span>
                </label>
              ))}
            </div>
            {instruments.length === 0 && (
              <p className="text-sm text-gray-500">Aucun instrument disponible. Créez d'abord des instruments.</p>
            )}
          </div>
        </>
      )}

      {/* Boutons d'action */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <Button variant="outline" onClick={onCancel}>
          Annuler
        </Button>
        <Button variant="primary" type="submit">
          {teacher ? 'Modifier' : 'Créer'}
        </Button>
      </div>
    </form>
  );
}
