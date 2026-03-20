import { Student } from '../../../../shared/types';
import { Badge } from '../../../../shared/components/Badge';
import { STUDENT_STATUS_LABELS } from '../../../../shared/constants/status';
import { LEVEL_LABELS } from '../../../../shared/constants/status';

interface StudentIdentityTabProps {
  student: Student;
  editable?: boolean;
  onDataChange?: (field: string, value: unknown) => void;
}

const statusColors: Record<string, 'success' | 'warning' | 'error' | 'info' | 'gray'> = {
  active: 'success',
  pending: 'warning',
  suspended: 'error',
  graduated: 'info',
  cancelled: 'gray',
};

export default function StudentIdentityTab({ student, editable = false }: StudentIdentityTabProps) {
  if (editable) {
    // Mode édition - utiliser StudentForm ou créer un formulaire d'édition
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-600 mb-1 block">Numéro d'élève</label>
            <div className="font-medium">{student.studentId}</div>
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">Email</label>
            <div className="flex items-center gap-2">
              <i className="fas fa-envelope text-primary-500" />
              <span className="font-medium">{student.email}</span>
            </div>
          </div>
          {student.phone && (
            <div>
              <label className="text-sm text-gray-600 mb-1 block">Téléphone</label>
              <div className="flex items-center gap-2">
                <i className="fas fa-phone text-primary-500" />
                <span className="font-medium">{student.phone}</span>
              </div>
            </div>
          )}
          <div>
            <label className="text-sm text-gray-600 mb-1 block">Date de naissance</label>
            <div className="flex items-center gap-2">
              <i className="fas fa-birthday-cake text-primary-500" />
              <span className="font-medium">
                {new Date(student.dateOfBirth).toLocaleDateString('fr-FR')}
              </span>
            </div>
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">Date d'inscription</label>
            <div className="flex items-center gap-2">
              <i className="fas fa-calendar text-primary-500" />
              <span className="font-medium">
                {new Date(student.enrollmentDate).toLocaleDateString('fr-FR')}
              </span>
            </div>
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-2 block">Statut</label>
            <Badge variant={statusColors[student.status] || 'gray'}>
              {STUDENT_STATUS_LABELS[student.status]}
            </Badge>
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-2 block">Niveau actuel</label>
            <Badge variant="primary">{LEVEL_LABELS[student.currentLevel]}</Badge>
          </div>
          {student.address && (
            <div className="md:col-span-2">
              <label className="text-sm text-gray-600 mb-1 block">Adresse</label>
              <div className="flex items-center gap-2">
                <i className="fas fa-map-marker-alt text-primary-500" />
                <span className="font-medium">
                  {student.address.street}, {student.address.postalCode} {student.address.city}
                </span>
              </div>
            </div>
          )}
        </div>
        {student.instruments && student.instruments.length > 0 && (
          <div>
            <label className="text-sm text-gray-600 mb-2 block">Instruments</label>
            <div className="flex flex-wrap gap-2">
              {student.instruments
                .filter((instrument) => instrument.instrument)
                .map((instrument) => (
                  <Badge key={instrument.id} variant="info">
                    <i className={`fas ${instrument.instrument!.icon} mr-1`} />
                    {instrument.instrument!.name}
                  </Badge>
                ))}
            </div>
          </div>
        )}
        {student.notes && (
          <div>
            <label className="text-sm text-gray-600 mb-2 block">Notes</label>
            <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{student.notes}</p>
          </div>
        )}
      </div>
    );
  }

  // Mode visualisation
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <div className="text-sm text-gray-600 mb-1">Numéro d'élève</div>
          <div className="font-medium">{student.studentId}</div>
        </div>
        <div>
          <div className="text-sm text-gray-600 mb-1">Email</div>
          <div className="flex items-center gap-2">
            <i className="fas fa-envelope text-primary-500" />
            <span className="font-medium">{student.email}</span>
          </div>
        </div>
        {student.phone && (
          <div>
            <div className="text-sm text-gray-600 mb-1">Téléphone</div>
            <div className="flex items-center gap-2">
              <i className="fas fa-phone text-primary-500" />
              <span className="font-medium">{student.phone}</span>
            </div>
          </div>
        )}
        <div>
          <div className="text-sm text-gray-600 mb-1">Date de naissance</div>
          <div className="flex items-center gap-2">
            <i className="fas fa-birthday-cake text-primary-500" />
            <span className="font-medium">
              {new Date(student.dateOfBirth).toLocaleDateString('fr-FR')}
            </span>
          </div>
        </div>
        <div>
          <div className="text-sm text-gray-600 mb-1">Date d'inscription</div>
          <div className="flex items-center gap-2">
            <i className="fas fa-calendar text-primary-500" />
            <span className="font-medium">
              {new Date(student.enrollmentDate).toLocaleDateString('fr-FR')}
            </span>
          </div>
        </div>
        <div>
          <div className="text-sm text-gray-600 mb-2">Statut</div>
          <Badge variant={statusColors[student.status] || 'gray'}>
            {STUDENT_STATUS_LABELS[student.status]}
          </Badge>
        </div>
        <div>
          <div className="text-sm text-gray-600 mb-2">Niveau actuel</div>
          <Badge variant="primary">{LEVEL_LABELS[student.currentLevel]}</Badge>
        </div>
        {student.address && (
          <div className="md:col-span-2">
            <div className="text-sm text-gray-600 mb-1">Adresse</div>
            <div className="flex items-center gap-2">
              <i className="fas fa-map-marker-alt text-primary-500" />
              <span className="font-medium">
                {student.address.street}, {student.address.postalCode} {student.address.city}
              </span>
            </div>
          </div>
        )}
      </div>
      {student.instruments && student.instruments.length > 0 && (
        <div>
          <div className="text-sm text-gray-600 mb-2">Instruments</div>
          <div className="flex flex-wrap gap-2">
            {student.instruments
              .filter((instrument) => instrument.instrument)
              .map((instrument) => (
                <Badge key={instrument.id} variant="info">
                  <i className={`fas ${instrument.instrument!.icon} mr-1`} />
                  {instrument.instrument!.name}
                </Badge>
              ))}
          </div>
        </div>
      )}
      {student.notes && (
        <div>
          <div className="text-sm text-gray-600 mb-2">Notes</div>
          <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{student.notes}</p>
        </div>
      )}
    </div>
  );
}

