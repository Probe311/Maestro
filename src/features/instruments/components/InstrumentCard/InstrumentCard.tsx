import { Instrument } from '../../../../shared/types';
import { InstrumentCategory } from '../../../../shared/types';
import { Badge } from '../../../../shared/components/Badge';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../../shared/constants/routes';
import { getInstrumentIconClass } from '../../../../shared/utils/instrumentIconUtils';

export interface InstrumentCardProps {
  instrument: Instrument;
  onClick?: () => void;
  showAvailability?: boolean;
  onEdit?: (instrument: Instrument) => void;
  onLoan?: (instrument: Instrument) => void;
}

const categoryLabels: Record<InstrumentCategory, string> = {
  [InstrumentCategory.STRINGS]: 'Cordes',
  [InstrumentCategory.WOODWIND]: 'Bois',
  [InstrumentCategory.BRASS]: 'Cuivres',
  [InstrumentCategory.PERCUSSION]: 'Percussion',
  [InstrumentCategory.KEYBOARD]: 'Clavier',
  [InstrumentCategory.MODERN]: 'Moderne',
};

export default function InstrumentCard({
  instrument,
  onClick,
  showAvailability = true,
  onEdit,
  onLoan,
}: InstrumentCardProps) {
  const handleEditClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onEdit?.(instrument);
  };
  const availabilityPercentage =
    instrument.totalCount > 0
      ? Math.round((instrument.availableCount / instrument.totalCount) * 100)
      : 0;

  const getAvailabilityColorClass = () => {
    if (availabilityPercentage >= 50) return 'bg-success-500';
    if (availabilityPercentage >= 25) return 'bg-warning-500';
    return 'bg-error-500';
  };

  return (
    <div className="relative bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 flex flex-col">
      <Link
        to={ROUTES.INSTRUMENT_DETAIL(instrument.id)}
        onClick={onClick}
        className="block flex-1"
      >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-primary-100 rounded-lg flex items-center justify-center">
            {instrument.icon ? (
              <i className={`${getInstrumentIconClass(instrument.icon)} ${instrument.icon} text-primary-600 text-3xl`} />
            ) : (
              <i className="fas fa-music text-primary-600 text-3xl" />
            )}
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900">{instrument.name}</h3>
            <Badge variant="primary" size="sm">
              {categoryLabels[instrument.category]}
            </Badge>
          </div>
        </div>
      </div>

      {instrument.description && (
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{instrument.description}</p>
      )}

      {showAvailability && (
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-600">Disponibilité</span>
            <span className="font-semibold text-gray-900">
              {instrument.availableCount} / {instrument.totalCount}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${getAvailabilityColorClass()}`}
              style={{ width: `${availabilityPercentage}%` }}
            />
          </div>
        </div>
      )}

      {instrument.location && (
        <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
          <i className="fas fa-map-marker-alt" />
          <span>{instrument.location}</span>
        </div>
      )}
      </Link>

      {/* Actions */}
      <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between gap-2">
        {instrument.availableCount > 0 && onLoan && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onLoan(instrument);
            }}
            className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors text-sm font-medium"
          >
            <i className="fas fa-hand-holding mr-2" />
            Prêter
          </button>
        )}
        {onEdit && (
          <button
            onClick={handleEditClick}
            className="p-2 text-gray-400 hover:text-primary-600 transition-colors ml-auto"
            title="Modifier"
          >
            <i className="fas fa-edit" />
          </button>
        )}
      </div>
    </div>
  );
}

