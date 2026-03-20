import { Enrollment } from '../../../../shared/types';
import { Badge } from '../../../../shared/components/Badge';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../../shared/constants/routes';
import { ENROLLMENT_STATUS_LABELS } from '../../../../shared/constants/status';

export interface EnrollmentCardProps {
  enrollment: Enrollment;
  onClick?: () => void;
}

const statusColors: Record<string, 'success' | 'warning' | 'error' | 'info' | 'gray'> = {
  pending: 'warning',
  approved: 'info',
  active: 'success',
  renewed: 'info',
  cancelled: 'error',
  expired: 'gray',
};

export default function EnrollmentCard({ enrollment, onClick }: EnrollmentCardProps) {
  return (
    <Link
      to={ROUTES.ENROLLMENT_DETAIL(enrollment.id)}
      onClick={onClick}
      className="block bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-1">
            {enrollment.student?.firstName || ''} {enrollment.student?.lastName || ''}
          </h3>
          <p className="text-sm text-gray-500">{enrollment.academicYear}</p>
        </div>
        <Badge variant={statusColors[enrollment.status] || 'gray'} size="sm">
          {ENROLLMENT_STATUS_LABELS[enrollment.status]}
        </Badge>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2 text-gray-600">
          <i className="fas fa-calendar w-4" />
          <span>
            Inscrit le {enrollment.enrollmentDate ? new Date(enrollment.enrollmentDate).toLocaleDateString('fr-FR') : '-'}
          </span>
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <i className="fas fa-book w-4" />
          <span>{enrollment.courses?.length ?? 0} cours</span>
        </div>
        {enrollment.paymentPlan && (
          <div className="flex items-center gap-2 text-gray-600">
            <i className="fas fa-euro-sign w-4" />
            <span>
              {enrollment.paymentPlan.totalPaid}€ / {enrollment.paymentPlan.amount}€
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}

