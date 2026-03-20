import { useState } from 'react';
import { Layout } from '../../../shared/components/Layout';
import { Input } from '../../../shared/components/Input';
import { Button } from '../../../shared/components/Button';

export default function PasswordPage() {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validatePassword = (password: string): string | null => {
    if (password.length < 12) {
      return 'Le mot de passe doit contenir au moins 12 caractères';
    }
    if (!/[A-Z]/.test(password)) {
      return 'Le mot de passe doit contenir au moins une lettre majuscule';
    }
    if (!/[a-z]/.test(password)) {
      return 'Le mot de passe doit contenir au moins une lettre minuscule';
    }
    if (!/[0-9]/.test(password)) {
      return 'Le mot de passe doit contenir au moins un chiffre';
    }
    if (!/[^A-Za-z0-9]/.test(password)) {
      return 'Le mot de passe doit contenir au moins un caractère spécial';
    }
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!formData.currentPassword) {
      newErrors.currentPassword = 'Le mot de passe actuel est requis';
    }

    const passwordError = validatePassword(formData.newPassword);
    if (passwordError) {
      newErrors.newPassword = passwordError;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // TODO: Envoyer la requête de changement de mot de passe
    setErrors({});
    alert('Mot de passe modifié avec succès');
  };

  const user = {
    firstName: 'Julien',
    lastName: 'VAISSIER',
    role: 'parent',
  };

  return (
    <Layout user={user}>
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Mot de passe</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Mot de passe actuel"
            type="password"
            value={formData.currentPassword}
            onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
            error={errors.currentPassword}
            required
          />

          <Input
            label="Saisir le nouveau mot de passe"
            type="password"
            value={formData.newPassword}
            onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
            error={errors.newPassword}
            required
          />

          <Input
            label="Ressaisir le nouveau mot de passe"
            type="password"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            error={errors.confirmPassword}
            required
          />

          <div className="bg-info-50 border border-info-200 rounded-lg p-4">
            <p className="text-sm text-gray-700">
              <span className="text-error-500">*</span> Le nouveau mot de passe doit avoir une longueur supérieure ou égale à 12 caractères, 
              et doit contenir au moins une lettre majuscule, une lettre minuscule, un chiffre et un caractère spécial.
            </p>
          </div>

          <div className="flex gap-4 justify-end">
            <Button type="button" variant="outline">
              Annuler
            </Button>
            <Button type="submit">
              Enregistrer
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
}

