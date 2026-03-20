import { useState } from 'react';
import { Layout } from '../../../shared/components/Layout';
import { Input } from '../../../shared/components/Input';
import { Select } from '../../../shared/components/Select';
import { Button } from '../../../shared/components/Button';
import FamilySubNav from '../components/FamilySubNav';
import { FamilyMember } from '../../../shared/types/portal';

// Données mockées
const mockFamilyData: FamilyMember = {
  id: '1',
  title: 'Monsieur',
  lastName: 'VAISSIER',
  firstName: 'Julien',
  dateOfBirth: new Date('1991-05-19'),
  placeOfBirth: 'Amiens',
  departmentOfBirth: '80',
  address: {
    street: '06 allée Carthon Ferrière',
    building: 'Bât. 3',
    postalCode: '33170',
    city: 'GRADIGNAN',
  },
  homePhone: '06 27 39 34 97',
  mobile: '06 27 39 34 97',
  email: 'vaissier.julien@gmail.com',
  familySituation: 'Vie maritale',
  socioProfessionalCode: 'EMPLOYE ADMINISTRATIF D\'E',
  profession: 'Chef de projets',
  otherParentToNotify: 'Oui',
  rate: 'CP. Parc. DÉCOUVERTE Gradig',
  paymentMethod: 'Prélèvement automatique',
  qfTier: '4',
  numberOfInstallments: '10 fois',
  numberOfMinorChildrenAtCRC: 1,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const titleOptions = [
  { value: 'Monsieur', label: 'Monsieur' },
  { value: 'Madame', label: 'Madame' },
  { value: 'Mademoiselle', label: 'Mademoiselle' },
];

const familySituationOptions = [
  { value: 'Vie maritale', label: 'Vie maritale' },
  { value: 'Célibataire', label: 'Célibataire' },
  { value: 'Divorcé(e)', label: 'Divorcé(e)' },
  { value: 'Veuf(ve)', label: 'Veuf(ve)' },
];

const yesNoOptions = [
  { value: 'Oui', label: 'Oui' },
  { value: 'Non', label: 'Non' },
];

export default function FamilyIdentityPage() {
  const [formData, setFormData] = useState<FamilyMember>(mockFamilyData);
  const [isModified, setIsModified] = useState(false);

  const handleChange = (field: keyof FamilyMember, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setIsModified(true);
  };

  const handleAddressChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      address: { ...(prev.address || {}), [field]: value },
    }));
    setIsModified(true);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const handleSave = () => {
    // TODO: Sauvegarder les données
    setIsModified(false);
  };

  const user = {
    firstName: 'Julien',
    lastName: 'VAISSIER',
    role: 'parent',
  };

  return (
    <Layout user={user}>
      <FamilySubNav />
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Responsable</h1>
          {isModified && (
            <div className="flex items-center gap-2 text-success-600">
              <i className="fas fa-check-circle" />
              <span className="text-sm font-medium">Éléments modifiés</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Colonne gauche */}
          <div className="space-y-4">
            <Select
              label="Civilité"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              options={titleOptions}
            />
            <Input
              label="Nom"
              value={formData.lastName}
              onChange={(e) => handleChange('lastName', e.target.value)}
            />
            <Input
              label="Prénom"
              value={formData.firstName}
              onChange={(e) => handleChange('firstName', e.target.value)}
            />
            <Input
              label="Date de naissance"
              value={formatDate(formData.dateOfBirth)}
              onChange={(e) => {
                const date = new Date(e.target.value);
                if (!isNaN(date.getTime())) {
                  handleChange('dateOfBirth', date);
                }
              }}
            />
            <Input
              label="Lieu de naissance"
              value={formData.placeOfBirth}
              onChange={(e) => handleChange('placeOfBirth', e.target.value)}
            />
            <Input
              label="Département de naissance"
              value={formData.departmentOfBirth}
              onChange={(e) => handleChange('departmentOfBirth', e.target.value)}
            />
          </div>

          {/* Colonne droite */}
          <div className="space-y-4">
            <Input
              label="Adresse"
              value={formData.address.street}
              onChange={(e) => handleAddressChange('street', e.target.value)}
            />
            <Input
              label=""
              value={formData.address.building || ''}
              onChange={(e) => handleAddressChange('building', e.target.value)}
              placeholder="Bâtiment, Appartement..."
            />
            <Input
              label="Code postal"
              value={formData.address.postalCode}
              onChange={(e) => handleAddressChange('postalCode', e.target.value)}
              highlighted
            />
            <Input
              label="Ville"
              value={formData.address.city}
              onChange={(e) => handleAddressChange('city', e.target.value)}
              highlighted
            />
            <Input
              label="Tél domicile"
              value={formData.homePhone || ''}
              onChange={(e) => handleChange('homePhone', e.target.value)}
            />
            <Input
              label="Mobile"
              value={formData.mobile}
              onChange={(e) => handleChange('mobile', e.target.value)}
              highlighted
            />
            <Input
              label="Tél pro"
              value={formData.workPhone || ''}
              onChange={(e) => handleChange('workPhone', e.target.value)}
            />
            <Input
              label="E-mail"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              type="email"
              highlighted
            />
          </div>
        </div>

        <hr className="my-6 border-gray-200" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Colonne gauche */}
          <div className="space-y-4">
            <Select
              label="Situation familiale"
              value={formData.familySituation}
              onChange={(e) => handleChange('familySituation', e.target.value)}
              options={familySituationOptions.map(s => ({ value: s.value, label: s.label }))}
            />
            <Select
              label="Code socio-professionnel"
              value={formData.socioProfessionalCode}
              onChange={(e) => handleChange('socioProfessionalCode', e.target.value)}
              options={[{ value: formData.socioProfessionalCode, label: formData.socioProfessionalCode }]}
            />
            <Input
              label="Profession"
              value={formData.profession || ''}
              onChange={(e) => handleChange('profession', e.target.value)}
            />
            <Select
              label="Autre parent à prévenir"
              value={formData.otherParentToNotify}
              onChange={(e) => handleChange('otherParentToNotify', e.target.value as 'Oui' | 'Non')}
              options={yesNoOptions}
            />
            <Select
              label="Tarif"
              value={formData.rate}
              onChange={(e) => handleChange('rate', e.target.value)}
              options={[{ value: formData.rate, label: formData.rate }]}
              highlighted
            />
            <Select
              label="Mode de paiement"
              value={formData.paymentMethod}
              onChange={(e) => handleChange('paymentMethod', e.target.value)}
              options={[{ value: formData.paymentMethod, label: formData.paymentMethod }]}
            />
            <Select
              label="Tranche de QF"
              value={formData.qfTier}
              onChange={(e) => handleChange('qfTier', e.target.value)}
              options={[{ value: formData.qfTier, label: formData.qfTier }]}
              highlighted
            />
            <Select
              label="Nombre de mensualités"
              value={formData.numberOfInstallments}
              onChange={(e) => handleChange('numberOfInstallments', e.target.value)}
              options={[{ value: formData.numberOfInstallments, label: formData.numberOfInstallments }]}
              highlighted
            />
            <Select
              label="Nb enfants mineurs au CRC"
              value={formData.numberOfMinorChildrenAtCRC.toString()}
              onChange={(e) => handleChange('numberOfMinorChildrenAtCRC', parseInt(e.target.value))}
              options={[{ value: '1', label: '1' }]}
              highlighted
            />
          </div>

          {/* Colonne droite */}
          <div className="space-y-4">
            <Input
              label="Tél supplémentaire"
              value=""
              onChange={() => {}}
            />
            <Input
              label="Tél supplémentaire"
              value=""
              onChange={() => {}}
            />
            <Input
              label="Tél supplémentaire"
              value=""
              onChange={() => {}}
            />
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <Button onClick={handleSave} size="lg">
            Enregistrer
          </Button>
        </div>
      </div>
    </Layout>
  );
}

