import { useState, useEffect } from 'react';
import { SystemSettings } from '../../types/admin';
import { AdminService } from '../../services/adminService';
import { Card, Button, FormField, Input, Select } from '../../../../shared/components';
import { useToast } from '../../../../shared/components/Toast';

const categoryOptions = [
  { value: 'general', label: 'Général' },
  { value: 'security', label: 'Sécurité' },
  { value: 'email', label: 'Email' },
  { value: 'backup', label: 'Sauvegarde' },
  { value: 'integration', label: 'Intégration' },
];

const typeOptions = [
  { value: 'string', label: 'Texte' },
  { value: 'number', label: 'Nombre' },
  { value: 'boolean', label: 'Booléen' },
  { value: 'json', label: 'JSON' },
];

export default function SettingsForm() {
  const [settings, setSettings] = useState<SystemSettings[]>([]);
  const [editingSetting, setEditingSetting] = useState<SystemSettings | null>(null);
  const [formData, setFormData] = useState({
    key: '',
    value: '',
    type: 'string' as SystemSettings['type'],
    category: 'general' as SystemSettings['category'],
    description: '',
  });
  const toast = useToast();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = () => {
    setSettings(AdminService.getSettings());
  };

  const handleEdit = (setting: SystemSettings) => {
    setEditingSetting(setting);
    setFormData({
      key: setting.key,
      value: String(setting.value),
      type: setting.type,
      category: setting.category,
      description: setting.description || '',
    });
  };

  const handleSave = () => {
    try {
      let value: string | number | boolean = formData.value;
      
      if (formData.type === 'number') {
        value = parseFloat(formData.value);
        if (isNaN(value as number)) {
          toast.error('La valeur doit être un nombre valide');
          return;
        }
      } else if (formData.type === 'boolean') {
        value = formData.value === 'true' || formData.value === '1';
      }

      AdminService.setSetting(
        formData.key,
        value,
        formData.type,
        formData.category,
        formData.description || undefined,
        'current-user-id' // En production, utiliser l'ID de l'utilisateur connecté
      );

      toast.success('Paramètre sauvegardé avec succès');
      setEditingSetting(null);
      setFormData({
        key: '',
        value: '',
        type: 'string',
        category: 'general',
        description: '',
      });
      loadSettings();
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  const handleCancel = () => {
    setEditingSetting(null);
    setFormData({
      key: '',
      value: '',
      type: 'string',
      category: 'general',
      description: '',
    });
  };

  const groupedSettings = settings.reduce((acc, setting) => {
    if (!acc[setting.category]) {
      acc[setting.category] = [];
    }
    acc[setting.category].push(setting);
    return acc;
  }, {} as Record<string, SystemSettings[]>);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Paramètres système</h2>
      </div>

      {editingSetting ? (
        <Card className="mb-6">
          <h3 className="text-lg font-semibold mb-4">Modifier le paramètre</h3>
          <div className="space-y-4">
            <FormField label="Clé" required>
              <Input value={formData.key} disabled />
            </FormField>

            <FormField label="Type" required>
              <Select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as SystemSettings['type'] })}
                options={typeOptions}
              />
            </FormField>

            <FormField label="Catégorie" required>
              <Select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as SystemSettings['category'] })}
                options={categoryOptions}
              />
            </FormField>

            <FormField label="Valeur" required>
              <Input
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                placeholder={
                  formData.type === 'boolean'
                    ? 'true ou false'
                    : formData.type === 'number'
                    ? '0'
                    : 'Valeur'
                }
              />
            </FormField>

            <FormField label="Description">
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Description du paramètre"
              />
            </FormField>

            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={handleCancel}>
                Annuler
              </Button>
              <Button onClick={handleSave}>Sauvegarder</Button>
            </div>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedSettings).map(([category, categorySettings]) => (
            <Card key={category}>
              <h3 className="text-lg font-semibold mb-4 capitalize">
                {categoryOptions.find((opt) => opt.value === category)?.label || category}
              </h3>
              <div className="space-y-3">
                {categorySettings.map((setting) => (
                  <div
                    key={setting.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{setting.key}</div>
                      {setting.description && (
                        <div className="text-sm text-gray-500 mt-1">{setting.description}</div>
                      )}
                      <div className="text-sm text-gray-700 mt-1">
                        <span className="font-medium">Valeur :</span>{' '}
                        <span className="font-mono">{String(setting.value)}</span>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(setting)}>
                      <i className="fas fa-edit mr-2" />
                      Modifier
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

