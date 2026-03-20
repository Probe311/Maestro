import { Teacher } from '../../../../shared/types';
import { Badge } from '../../../../shared/components/Badge';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../../shared/constants/routes';
import { ContractType } from '../../../../shared/types';
import { getTeacherIcon, getTeacherInstruments } from '../../utils/teacherUtils';
import { getInstrumentIconClass } from '../../../../shared/utils/instrumentIconUtils';

export interface TeacherCardProps {
  teacher: Teacher;
  onClick?: () => void;
  onEdit?: (teacher: Teacher) => void;
  onDelete?: (teacher: Teacher) => void;
}

const contractLabels: Record<ContractType, string> = {
  [ContractType.PERMANENT]: 'Permanent',
  [ContractType.TEMPORARY]: 'Temporaire',
  [ContractType.PART_TIME]: 'Temps partiel',
  [ContractType.VOLUNTEER]: 'Bénévole',
};

export default function TeacherCard({ teacher, onClick, onEdit, onDelete }: TeacherCardProps) {
  const handleEditClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onEdit?.(teacher);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onDelete?.(teacher);
  };

  return (
    <div className="card-hover relative p-6 group flex flex-col">
      <Link
        to={ROUTES.TEACHER_DETAIL(teacher.id)}
        onClick={onClick}
        className="block flex-1"
      >
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-200 rounded-xl flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
              {teacher.avatar ? (
                <img
                  src={teacher.avatar}
                  alt={`${teacher.firstName} ${teacher.lastName}`}
                  className="w-16 h-16 rounded-xl object-cover"
                />
              ) : (
                <i className={`${getInstrumentIconClass(getTeacherIcon(teacher))} ${getTeacherIcon(teacher)} text-primary-600 text-2xl`} />
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-700 transition-colors">
                {teacher.firstName} {teacher.lastName}
              </h3>
              <p className="text-sm text-gray-500 mt-0.5">{teacher.teacherId}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="info" size="sm">
              {contractLabels[teacher.contractType]}
            </Badge>
          </div>
        </div>

        <div className="space-y-2.5 text-sm">
          <div className="flex items-center gap-2.5 text-gray-600">
            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
              <i className="fas fa-envelope text-gray-500 text-xs" />
            </div>
            <span className="text-gray-700">{teacher.email}</span>
          </div>
          {teacher.phone && (
            <div className="flex items-center gap-2.5 text-gray-600">
              <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-phone text-gray-500 text-xs" />
              </div>
              <span className="text-gray-700">{teacher.phone}</span>
            </div>
          )}
          <div className="flex items-center gap-2.5 text-gray-600">
            <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
              <i className="fas fa-music text-primary-600 text-xs" />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {(() => {
                const teacherInstruments = getTeacherInstruments(teacher);
                if (teacherInstruments.length === 0) {
                  return <span className="text-gray-400">Aucun</span>;
                }
                return teacherInstruments.map((instrument) => (
                  <span
                    key={instrument.id}
                    className="flex items-center gap-1"
                    title={instrument.name}
                  >
                    <i className={`${getInstrumentIconClass(instrument.icon)} ${instrument.icon} text-primary-600`} />
                  </span>
                ));
              })()}
            </div>
          </div>
          {teacher.workingHours?.weeklyHours !== undefined && (
            <div className="flex items-center gap-2.5 text-gray-600">
              <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
                <i className="fas fa-clock text-primary-600 text-xs" />
              </div>
              <span className="text-gray-700">{teacher.workingHours?.weeklyHours}h</span>
            </div>
          )}
          {teacher.hourlyRate && (
            <div className="flex items-center gap-2.5 text-gray-600">
              <div className="w-8 h-8 bg-success-50 rounded-lg flex items-center justify-center">
                <i className="fas fa-euro-sign text-success-600 text-xs" />
              </div>
              <span className="text-gray-700 font-medium">{teacher.hourlyRate}€/h</span>
            </div>
          )}
        </div>
      </Link>
      {(onEdit || onDelete) && (
        <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-gray-200 z-10">
          {onEdit && (
            <button
              onClick={handleEditClick}
              className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all duration-200"
              title="Modifier"
            >
              <i className="fas fa-edit" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={handleDeleteClick}
              className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
              title="Supprimer"
            >
              <i className="fas fa-trash" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

