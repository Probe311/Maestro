import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Enrollment } from '../../../shared/types';
import { EnrollmentService } from '../services/enrollmentService';
import { ROUTES } from '../../../shared/constants/routes';
import { Button, Badge, LoadingState } from '../../../shared/components';
import { ENROLLMENT_STATUS_LABELS } from '../../../shared/constants/status';
import { PAYMENT_STATUS_LABELS } from '../../../shared/constants/status';

const statusColors: Record<string, 'success' | 'warning' | 'error' | 'info' | 'gray'> = {
  pending: 'warning',
  approved: 'info',
  active: 'success',
  renewed: 'info',
  cancelled: 'error',
  expired: 'gray',
};

export default function EnrollmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    if (id) {
      const data = EnrollmentService.getById(id);
      if (isMounted) {
        setEnrollment(data);
        setIsLoading(false);
      }
    }
    
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleApprove = () => {
    if (enrollment && window.confirm('Approuver cette inscription ?')) {
      EnrollmentService.approve(enrollment.id);
      const updated = EnrollmentService.getById(enrollment.id);
      setEnrollment(updated);
    }
  };

  const handleReject = () => {
    if (enrollment) {
      const reason = window.prompt('Raison du refus :');
      if (reason) {
        EnrollmentService.reject(enrollment.id, reason);
        const updated = EnrollmentService.getById(enrollment.id);
        setEnrollment(updated);
      }
    }
  };

  if (isLoading) {
    return <LoadingState text="Chargement de l'inscription..." size="md" />;
  }

  if (!enrollment) {
    return (
      <div className="text-center py-12">
        <i className="fas fa-exclamation-triangle text-gray-300 text-6xl mb-4" />
        <p className="text-gray-600 text-lg mb-4">Inscription introuvable</p>
        <Link to={ROUTES.ENROLLMENTS}>
          <Button variant="primary">Retour à la liste</Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to={ROUTES.ENROLLMENTS}>
            <Button variant="ghost" icon="fa-arrow-left" size="sm">
              Retour
            </Button>
          </Link>
          <div>
              <h1 className="text-4xl font-bold mb-2">
              Inscription - {enrollment.academicYear}
            </h1>
              <p className="text-gray-600 text-lg">
                {enrollment.student?.firstName || ''} {enrollment.student?.lastName || ''}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {enrollment.status === 'pending' && (
            <>
              <Button variant="primary" icon="fa-check" onClick={handleApprove}>
                Approuver
              </Button>
              <Button variant="danger" icon="fa-times" onClick={handleReject}>
                Refuser
              </Button>
            </>
          )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informations principales */}
        <div className="lg:col-span-2 space-y-6">
          {/* Informations générales */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations générales</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-600 mb-1">Statut</div>
                <Badge variant={statusColors[enrollment.status] || 'gray'}>
                  {ENROLLMENT_STATUS_LABELS[enrollment.status]}
                </Badge>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Année académique</div>
                <div className="font-medium">{enrollment.academicYear}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Date d'inscription</div>
                <div className="font-medium">
                  {enrollment.enrollmentDate ? new Date(enrollment.enrollmentDate).toLocaleDateString('fr-FR') : '-'}
                </div>
              </div>
              {enrollment.renewalDate && (
                <div>
                  <div className="text-sm text-gray-600 mb-1">Date de renouvellement</div>
                  <div className="font-medium">
                    {(() => {
                      const date = new Date(enrollment.renewalDate);
                      return isNaN(date.getTime()) ? '-' : date.toLocaleDateString('fr-FR');
                    })()}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Cours */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Cours</h3>
            {enrollment.courses && enrollment.courses.length > 0 ? (
              <div className="space-y-2">
                <p className="text-gray-600">{enrollment.courses.length} cours sélectionné(s)</p>
              </div>
            ) : (
              <p className="text-gray-500">Aucun cours sélectionné</p>
            )}
          </div>

          {/* Plan de paiement */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Plan de paiement</h3>
            {enrollment.paymentPlan && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Montant total</span>
                <span className="text-2xl font-bold text-primary-600">
                  {enrollment.paymentPlan.amount}€
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Payé</span>
                <span className="text-xl font-semibold text-success-600">
                  {enrollment.paymentPlan.totalPaid}€
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Restant</span>
                <span className="text-xl font-semibold text-gray-900">
                  {enrollment.paymentPlan.remainingAmount}€
                </span>
              </div>

              <div className="mt-4 pt-4 border-t">
                <h4 className="font-semibold text-gray-900 mb-2">Échéances</h4>
                <div className="space-y-2">
                    {enrollment.paymentPlan.installments && enrollment.paymentPlan.installments.map((installment) => {
                      const dueDate = installment.dueDate ? new Date(installment.dueDate) : null;
                      const isValidDate = dueDate && !isNaN(dueDate.getTime());
                      return (
                    <div
                      key={installment.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <div className="font-medium">{installment.amount}€</div>
                        <div className="text-sm text-gray-600">
                              {isValidDate ? dueDate.toLocaleDateString('fr-FR') : '-'}
                        </div>
                      </div>
                      <Badge
                        variant={
                          installment.status === 'paid'
                            ? 'success'
                            : installment.status === 'overdue'
                            ? 'error'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {PAYMENT_STATUS_LABELS[installment.status]}
                      </Badge>
                    </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Notes */}
          {enrollment.notes && (
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Notes</h3>
              <p className="text-gray-700">{enrollment.notes}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Actions rapides */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
            <div className="space-y-2">
              {enrollment.status === 'pending' && (
                <>
                  <Button
                    variant="primary"
                    fullWidth
                    icon="fa-check"
                    onClick={handleApprove}
                  >
                    Approuver
                  </Button>
                  <Button
                    variant="danger"
                    fullWidth
                    icon="fa-times"
                    onClick={handleReject}
                  >
                    Refuser
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

