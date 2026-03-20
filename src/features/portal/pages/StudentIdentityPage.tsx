import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Layout } from '../../../shared/components/Layout';
import { Input } from '../../../shared/components/Input';
import { Select } from '../../../shared/components/Select';
import { Checkbox } from '../../../shared/components/Checkbox';
import { Radio } from '../../../shared/components/Radio';
import { Button } from '../../../shared/components/Button';
import StudentSubNav from '../components/StudentSubNav';
import { StudentIdentity } from '../../../shared/types/portal';

// Données mockées
const mockStudentData: StudentIdentity = {
  id: '1',
  studentId: 'ST001',
  title: 'Monsieur',
  lastName: 'AGOSTINI VAISSIER',
  firstName: 'Paul',
  dateOfBirth: new Date('2018-11-28'),
  placeOfBirth: 'Talence',
  departmentOfBirth: '33',
  familySituation: 'Célibataire',
  emergencyContact: 'Léa Agostini',
  emergencyPhone: '0628470434',
  school: 'Élémentaire Martinon',
  studentHeight: 'Entre 1m10 et 1m20',
  useLegalGuardianContact: true,
  address: {
    street: '06 allée Carthon Ferrière',
    building: 'Bât. 3',
    postalCode: '33170',
    city: 'GRADIGNAN',
  },
  homePhone: '06 27 39 34 97',
  mobile: '06 27 39 34 97',
  email: 'vaissier.julien@gmail.com',
  imageRight: 'Non',
  exitAuthorization: 'Non',
  schoolLevel: 'CE1',
  createdAt: new Date(),
  updatedAt: new Date(),
};

const titleOptions = [
  { value: 'Monsieur', label: 'Monsieur' },
  { value: 'Madame', label: 'Madame' },
  { value: 'Mademoiselle', label: 'Mademoiselle' },
];

const familySituationOptions = [
  { value: 'Célibataire', label: 'Célibataire' },
  { value: 'Vie maritale', label: 'Vie maritale' },
  { value: 'Divorcé(e)', label: 'Divorcé(e)' },
];

const yesNoOptions = [
  { value: 'Oui', label: 'Oui' },
  { value: 'Non', label: 'Non' },
];

export default function StudentIdentityPage() {
  const { id } = useParams<{ id: string }>();
  const [formData, setFormData] = useState<StudentIdentity>(mockStudentData);
  const [isModified, setIsModified] = useState(false);

  const handleChange = (field: keyof StudentIdentity, value: any) => {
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

  if (!id) return null;

  return (
    <Layout user={user}>
      <div className="mb-4">
        <select className="px-4 py-2 border border-gray-300 rounded-lg">
          <option>AGOSTINI VAISSIER Paul</option>
        </select>
      </div>

      <StudentSubNav studentId={id} />

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Elève</h1>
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
            <Select
              label="Situation familiale"
              value={formData.familySituation}
              onChange={(e) => handleChange('familySituation', e.target.value)}
              options={familySituationOptions.map(s => ({ value: s.value, label: s.label }))}
            />
            <Input
              label="Personne à prévenir"
              value={formData.emergencyContact}
              onChange={(e) => handleChange('emergencyContact', e.target.value)}
            />
            <Input
              label="Tél urgence"
              value={formData.emergencyPhone}
              onChange={(e) => handleChange('emergencyPhone', e.target.value)}
            />
            <Select
              label="Établissement scolaire"
              value={formData.school}
              onChange={(e) => handleChange('school', e.target.value)}
              options={[{ value: formData.school, label: formData.school }]}
            />
            <Select
              label="Demande de prêt d'instrument"
              value={formData.instrumentLoanRequest || ''}
              onChange={(e) => handleChange('instrumentLoanRequest', e.target.value)}
              options={[{ value: '', label: '-' }]}
            />
            <Select
              label="Taille de l'élève"
              value={formData.studentHeight || ''}
              onChange={(e) => handleChange('studentHeight', e.target.value)}
              options={[{ value: formData.studentHeight || '', label: formData.studentHeight || '-' }]}
            />
          </div>

          {/* Colonne droite */}
          <div className="space-y-4">
            <Checkbox
              label="Utiliser les coordonnées du responsable légal"
              checked={formData.useLegalGuardianContact}
              onChange={(e) => handleChange('useLegalGuardianContact', e.target.checked)}
            />
            <Input
              label="Adresse"
              value={formData.address.street}
              onChange={(e) => handleAddressChange('street', e.target.value)}
            />
            <Input
              label="Bât. 3"
              value={formData.address.building || ''}
              onChange={(e) => handleAddressChange('building', e.target.value)}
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
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Droit à l'image
              </label>
              <div className="flex gap-4">
                <Radio
                  name="imageRight"
                  label="Oui"
                  value="Oui"
                  checked={formData.imageRight === 'Oui'}
                  onChange={(e) => handleChange('imageRight', e.target.value)}
                />
                <Radio
                  name="imageRight"
                  label="Non"
                  value="Non"
                  checked={formData.imageRight === 'Non'}
                  onChange={(e) => handleChange('imageRight', e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Autorisation de sortie
              </label>
              <div className="flex gap-4">
                <Radio
                  name="exitAuthorization"
                  label="Oui"
                  value="Oui"
                  checked={formData.exitAuthorization === 'Oui'}
                  onChange={(e) => handleChange('exitAuthorization', e.target.value)}
                />
                <Radio
                  name="exitAuthorization"
                  label="Non"
                  value="Non"
                  checked={formData.exitAuthorization === 'Non'}
                  onChange={(e) => handleChange('exitAuthorization', e.target.value)}
                />
              </div>
            </div>
            <Select
              label="Niveau scolaire 2025/2026"
              value={formData.schoolLevel || ''}
              onChange={(e) => handleChange('schoolLevel', e.target.value)}
              options={[{ value: formData.schoolLevel || '', label: formData.schoolLevel || '-' }]}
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

