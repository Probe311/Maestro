import { Student } from '../../../../shared/types';
import { Badge } from '../../../../shared/components/Badge';
import { STUDENT_STATUS_LABELS } from '../../../../shared/constants/status';
import { LEVEL_LABELS } from '../../../../shared/constants/status';

export interface StudentCardProps {
  student: Student;
  onClick?: () => void;
  onView?: (student: Student) => void;
  onEdit?: (student: Student) => void;
  onDelete?: (student: Student) => void;
}

const statusColors: Record<string, 'success' | 'warning' | 'error' | 'info' | 'gray'> = {
  active: 'success',
  pending: 'warning',
  suspended: 'error',
  graduated: 'info',
  cancelled: 'gray',
};

export default function StudentCard({ student, onClick, onView, onEdit, onDelete }: StudentCardProps) {
  const handleViewClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onView?.(student);
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onEdit?.(student);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onDelete?.(student);
  };

  return (
    <div className="card-hover relative p-6 group flex flex-col">
      <div
        onClick={onClick}
        className="block flex-1"
      >
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-200 rounded-xl flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
              {student.avatar ? (
                <img
                  src={student.avatar}
                  alt={`${student.firstName} ${student.lastName}`}
                  className="w-16 h-16 rounded-xl object-cover"
                />
              ) : (
                <i className="fas fa-user text-primary-600 text-2xl" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-700 transition-colors">
                {student.firstName} {student.lastName}
              </h3>
              <p className="text-sm text-gray-500 mt-0.5">{student.studentId}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={statusColors[student.status] || 'gray'} size="sm">
              {STUDENT_STATUS_LABELS[student.status]}
            </Badge>
          </div>
        </div>

        <div className="space-y-2.5 text-sm">
          <div className="flex items-center gap-2.5 text-gray-600">
            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
              <i className="fas fa-envelope text-gray-500 text-xs" />
            </div>
            <span className="text-gray-700">{student.email}</span>
          </div>
          {student.phone && (
            <div className="flex items-center gap-2.5 text-gray-600">
              <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-phone text-gray-500 text-xs" />
              </div>
              <span className="text-gray-700">{student.phone}</span>
            </div>
          )}
          <div className="flex items-center gap-2.5 text-gray-600">
            <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
              <i className="fas fa-graduation-cap text-primary-600 text-xs" />
            </div>
            <span className="text-gray-700 font-medium">{LEVEL_LABELS[student.currentLevel]}</span>
          </div>
          {student.instruments && student.instruments.length > 0 && (
            <div className="flex items-center gap-2.5 text-gray-600">
              <div className="w-8 h-8 bg-accent-50 rounded-lg flex items-center justify-center">
                <i className="fas fa-music text-accent-600 text-xs" />
              </div>
              <span className="text-gray-700">{student.instruments.length} instrument{student.instruments.length > 1 ? 's' : ''}</span>
            </div>
          )}
        </div>
      </div>
      {(onView || onEdit || onDelete) && (
        <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-gray-200 z-10">
          {onView && (
            <button
              onClick={handleViewClick}
              className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all duration-200"
              title="Voir"
            >
              <i className="fas fa-eye" />
            </button>
          )}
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

