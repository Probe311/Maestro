import { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Teacher, ContractType } from '../../../../shared/types';
import { TeacherService } from '../../services/teacherService';

interface TeacherProfessionalTabProps {
  teacher: Teacher;
  editable?: boolean;
}

export interface TeacherProfessionalTabRef {
  save: () => void;
}

const contractOptions = [
  { value: ContractType.PERMANENT, label: 'Permanent' },
  { value: ContractType.TEMPORARY, label: 'Temporaire' },
  { value: ContractType.PART_TIME, label: 'Temps partiel' },
  { value: ContractType.VOLUNTEER, label: 'Bénévole' },
];

const TeacherProfessionalTab = forwardRef<TeacherProfessionalTabRef, TeacherProfessionalTabProps>(
  ({ teacher, editable = false }, ref) => {
    const [formData, setFormData] = useState({
      contractType: teacher.contractType,
      hourlyRate: teacher.hourlyRate?.toString() || '',
      hireDate: teacher.hireDate ? new Date(teacher.hireDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      weeklyHours: teacher.workingHours?.weeklyHours || 20,
    });

    useEffect(() => {
      setFormData({
        contractType: teacher.contractType,
        hourlyRate: teacher.hourlyRate?.toString() || '',
        hireDate: teacher.hireDate ? new Date(teacher.hireDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        weeklyHours: teacher.workingHours?.weeklyHours || 20,
      });
    }, [teacher]);

    const handleSave = () => {
      const teacherData = {
        contractType: formData.contractType,
        hourlyRate: formData.hourlyRate ? (isNaN(parseFloat(formData.hourlyRate)) ? undefined : parseFloat(formData.hourlyRate)) : undefined,
        hireDate: new Date(formData.hireDate),
        workingHours: {
          weeklyHours: formData.weeklyHours,
          schedule: teacher.workingHours?.schedule || {},
        },
      };

      TeacherService.update(teacher.id, teacherData);
    };

    useImperativeHandle(ref, () => ({
      save: handleSave,
    }));

  if (editable) {
    return (
      <div className="space-y-6">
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
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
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
      </div>
    );
  }

  // Mode visualisation
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <div className="text-sm text-gray-600 mb-1">Type de contrat</div>
          <div className="font-medium">{contractOptions.find(opt => opt.value === teacher.contractType)?.label}</div>
        </div>
        <div>
          <div className="text-sm text-gray-600 mb-1">Date d'embauche</div>
          <div className="flex items-center gap-2">
            <i className="fas fa-calendar text-primary-500" />
            <span className="font-medium">
              {teacher.hireDate ? new Date(teacher.hireDate).toLocaleDateString('fr-FR') : 'Non définie'}
            </span>
          </div>
        </div>
        <div>
          <div className="text-sm text-gray-600 mb-1">Heures par semaine</div>
          <div className="font-medium">{teacher.workingHours?.weeklyHours || 0}h</div>
        </div>
        <div>
          <div className="text-sm text-gray-600 mb-1">Taux horaire</div>
          <div className="font-medium">{teacher.hourlyRate ? `${teacher.hourlyRate}€/h` : 'Non défini'}</div>
        </div>
      </div>
    </div>
  );
  }
);

TeacherProfessionalTab.displayName = 'TeacherProfessionalTab';

export default TeacherProfessionalTab;

