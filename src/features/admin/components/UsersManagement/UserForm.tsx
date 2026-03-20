import { useState, useEffect } from 'react';
import { User } from '../../../../shared/types';
import { UserRole, ROLE_LABELS } from '../../../../shared/constants/roles';
import { UserManagementService } from '../../services/userManagementService';
import { Modal, Button, FormField, Input, Select } from '../../../../shared/components';
import { useToast } from '../../../../shared/components/Toast';

export interface UserFormProps {
  user?: User | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
}

const roleOptions = Object.values(UserRole).map((role) => ({
  value: role,
  label: ROLE_LABELS[role],
}));

export default function UserForm({ user, isOpen, onClose, onSubmit }: UserFormProps) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: UserRole.SECRETARY as UserRole,
    password: '',
    isActive: true,
    street: '',
    city: '',
    postalCode: '',
    country: 'France',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const toast = useToast();

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone || '',
        role: user.role,
        password: '',
        isActive: user.isActive,
        street: user.address?.street || '',
        city: user.address?.city || '',
        postalCode: user.address?.postalCode || '',
        country: user.address?.country || 'France',
      });
    } else {
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        role: UserRole.SECRETARY,
        password: '',
        isActive: true,
        street: '',
        city: '',
        postalCode: '',
        country: 'France',
      });
    }
    setErrors({});
  }, [user, isOpen]);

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

    if (!user && !formData.password) {
      newErrors.password = 'Le mot de passe est requis pour un nouvel utilisateur';
    }

    if (formData.password && formData.password.length < 6) {
      newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) {
      return;
    }

    try {
      const userData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone || undefined,
        role: formData.role,
        password: formData.password || (user?.password || ''),
        isActive: formData.isActive,
        address: {
          street: formData.street,
          city: formData.city,
          postalCode: formData.postalCode,
          country: formData.country,
        },
      };

      if (user) {
        UserManagementService.update(user.id, userData);
        toast.success('Utilisateur modifié avec succès');
      } else {
        UserManagementService.create(userData);
        toast.success('Utilisateur créé avec succès');
      }

      onSubmit();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la sauvegarde';
      toast.error(errorMessage);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={user ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
      size="lg"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button onClick={handleSubmit}>
            {user ? 'Modifier' : 'Créer'}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Prénom" error={errors.firstName} required>
            <Input
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              placeholder="Prénom"
            />
          </FormField>

          <FormField label="Nom" error={errors.lastName} required>
            <Input
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              placeholder="Nom"
            />
          </FormField>
        </div>

        <FormField label="Email" error={errors.email} required>
          <Input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="email@example.com"
          />
        </FormField>

        <FormField label="Téléphone">
          <Input
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="+33 1 23 45 67 89"
          />
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Rôle" required>
            <Select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
              options={roleOptions}
            />
          </FormField>

          <FormField label="Mot de passe" error={errors.password} required={!user}>
            <Input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder={user ? 'Laisser vide pour ne pas modifier' : 'Mot de passe'}
            />
          </FormField>
        </div>

        <div className="border-t pt-4">
          <h3 className="text-lg font-semibold mb-4">Adresse</h3>
          <div className="space-y-4">
            <FormField label="Rue">
              <Input
                value={formData.street}
                onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                placeholder="Numéro et nom de rue"
              />
            </FormField>

            <div className="grid grid-cols-2 gap-4">
              <FormField label="Code postal">
                <Input
                  value={formData.postalCode}
                  onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                  placeholder="75001"
                />
              </FormField>

              <FormField label="Ville">
                <Input
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Paris"
                />
              </FormField>
            </div>

            <FormField label="Pays">
              <Input
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                placeholder="France"
              />
            </FormField>
          </div>
        </div>

        <FormField label="Statut">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <label className="text-sm text-gray-700">Compte actif</label>
          </div>
        </FormField>
      </div>
    </Modal>
  );
}

