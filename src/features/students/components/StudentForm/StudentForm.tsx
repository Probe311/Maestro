import { useState, useEffect } from 'react';
import { Student, StudentStatus, Level, UserRole } from '../../../../shared/types';
import { StudentService } from '../../services/studentService';
import { Button } from '../../../../shared/components/Button';

export interface StudentFormProps {
  student?: Student | null;
  onSubmit: () => void;
  onCancel: () => void;
}

const statusOptions = [
  { value: StudentStatus.ACTIVE, label: 'Actif' },
  { value: StudentStatus.PENDING, label: 'En attente' },
  { value: StudentStatus.SUSPENDED, label: 'Suspendu' },
  { value: StudentStatus.GRADUATED, label: 'Diplômé' },
  { value: StudentStatus.CANCELLED, label: 'Annulé' },
];

const levelOptions = [
  { value: Level.BEGINNER, label: 'Débutant' },
  { value: Level.ELEMENTARY, label: 'Élémentaire' },
  { value: Level.INTERMEDIATE, label: 'Intermédiaire' },
  { value: Level.ADVANCED, label: 'Avancé' },
  { value: Level.EXPERT, label: 'Expert' },
  { value: Level.PROFESSIONAL, label: 'Professionnel' },
];

export default function StudentForm({ student, onSubmit, onCancel }: StudentFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    status: StudentStatus.PENDING,
    currentLevel: Level.BEGINNER,
    enrollmentDate: new Date().toISOString().split('T')[0],
    notes: '',
    street: '',
    city: '',
    postalCode: '',
    country: 'France',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (student) {
      setFormData({
        firstName: student.firstName,
        lastName: student.lastName,
        email: student.email,
        phone: student.phone || '',
        dateOfBirth: student.dateOfBirth ? new Date(student.dateOfBirth).toISOString().split('T')[0] : '',
        status: student.status,
        currentLevel: student.currentLevel,
        enrollmentDate: student.enrollmentDate ? new Date(student.enrollmentDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        notes: student.notes || '',
        street: student.address?.street || '',
        city: student.address?.city || '',
        postalCode: student.address?.postalCode || '',
        country: student.address?.country || 'France',
      });
    }
  }, [student]);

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

    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = 'La date de naissance est requise';
    } else {
      const dateOfBirth = new Date(formData.dateOfBirth);
      if (isNaN(dateOfBirth.getTime())) {
        newErrors.dateOfBirth = 'La date de naissance n\'est pas valide';
      }
      // Vérifier que la date de naissance n'est pas dans le futur
      if (dateOfBirth > new Date()) {
        newErrors.dateOfBirth = 'La date de naissance ne peut pas être dans le futur';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const studentData = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim() || undefined,
      dateOfBirth: new Date(formData.dateOfBirth),
      status: formData.status,
      currentLevel: formData.currentLevel,
      enrollmentDate: new Date(formData.enrollmentDate),
      notes: formData.notes.trim() || undefined,
      address: formData.street || formData.city || formData.postalCode
        ? {
            street: formData.street.trim(),
            city: formData.city.trim(),
            postalCode: formData.postalCode.trim(),
            country: formData.country.trim(),
          }
        : undefined,
      role: UserRole.STUDENT,
      password: 'student123', // En production, générer un mot de passe sécurisé
      isActive: true,
    };

    if (student) {
      StudentService.update(student.id, studentData);
    } else {
      StudentService.create(studentData);
    }

    onSubmit();
  };

  const handleNext = () => {
    // Valider l'étape actuelle
    if (currentStep === 1) {
      const stepErrors: Record<string, string> = {};
      if (!formData.firstName.trim()) stepErrors.firstName = 'Le prénom est requis';
      if (!formData.lastName.trim()) stepErrors.lastName = 'Le nom est requis';
      if (!formData.email.trim()) {
        stepErrors.email = 'L\'email est requis';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        stepErrors.email = 'L\'email n\'est pas valide';
      }
      if (!formData.dateOfBirth) {
        stepErrors.dateOfBirth = 'La date de naissance est requise';
      }
      setErrors(stepErrors);
      if (Object.keys(stepErrors).length === 0) {
        setCurrentStep(2);
      }
    } else if (currentStep === 2) {
      setCurrentStep(3);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Indicateur de progression */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">
            Étape {currentStep} sur {totalSteps}
          </span>
          <span className="text-sm text-gray-500">
            {Math.round((currentStep / totalSteps) * 100)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-primary-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      {/* Étape 1: Informations personnelles */}
      {currentStep === 1 && (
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

          <div>
            <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700 mb-2">
              Date de naissance <span className="text-error-500">*</span>
            </label>
            <input
              id="dateOfBirth"
              type="date"
              value={formData.dateOfBirth}
              onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                errors.dateOfBirth ? 'border-error-500' : 'border-gray-300'
              }`}
            />
            {errors.dateOfBirth && (
              <p className="mt-1 text-sm text-error-500">{errors.dateOfBirth}</p>
            )}
          </div>
        </div>
        </div>
      )}

      {/* Étape 2: Adresse */}
      {currentStep === 2 && (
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
      )}

      {/* Étape 3: Informations administratives */}
      {currentStep === 3 && (
        <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations administratives</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
              Statut
            </label>
            <select
              id="status"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as StudentStatus })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="currentLevel" className="block text-sm font-medium text-gray-700 mb-2">
              Niveau actuel
            </label>
            <select
              id="currentLevel"
              value={formData.currentLevel}
              onChange={(e) => setFormData({ ...formData, currentLevel: e.target.value as Level })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              {levelOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="enrollmentDate" className="block text-sm font-medium text-gray-700 mb-2">
              Date d'inscription
            </label>
            <input
              id="enrollmentDate"
              type="date"
              value={formData.enrollmentDate}
              onChange={(e) => setFormData({ ...formData, enrollmentDate: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
            Notes administratives
          </label>
          <textarea
            id="notes"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder="Notes sur l'élève..."
          />
        </div>
        </div>
      )}

      {/* Boutons de navigation */}
      <div className="flex justify-between pt-6 border-t">
        <div>
          {currentStep > 1 && (
            <Button type="button" variant="outline" onClick={handlePrevious}>
              <i className="fas fa-arrow-left mr-2" />
              Précédent
            </Button>
          )}
        </div>
        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={onCancel}>
            Annuler
          </Button>
          {currentStep < totalSteps ? (
            <Button type="button" variant="primary" onClick={handleNext}>
              Suivant
              <i className="fas fa-arrow-right ml-2" />
            </Button>
          ) : (
            <Button type="submit" variant="primary">
              {student ? 'Modifier' : 'Créer'}
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}

