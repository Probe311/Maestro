import { Group, GroupType } from '../../../../shared/types';
import { Badge } from '../../../../shared/components/Badge';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../../shared/constants/routes';

export interface GroupCardProps {
  group: Group;
  onClick?: () => void;
  onEdit?: (group: Group) => void;
}

const groupTypeLabels: Record<GroupType, string> = {
  [GroupType.ORCHESTRA]: 'Orchestre',
  [GroupType.CHOIR]: 'Chorale',
  [GroupType.ENSEMBLE]: 'Ensemble',
  [GroupType.BAND]: 'Harmonie',
  [GroupType.QUARTET]: 'Quatuor',
  [GroupType.OTHER]: 'Autre',
};

const groupTypeIcons: Record<GroupType, string> = {
  [GroupType.ORCHESTRA]: 'fa-users',
  [GroupType.CHOIR]: 'fa-music',
  [GroupType.ENSEMBLE]: 'fa-guitar',
  [GroupType.BAND]: 'fa-drum',
  [GroupType.QUARTET]: 'fa-microphone',
  [GroupType.OTHER]: 'fa-headphones',
};

export default function GroupCard({
  group,
  onClick,
  onEdit,
}: GroupCardProps) {
  const handleEditClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onEdit?.(group);
  };

  return (
    <div className="relative bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 flex flex-col">
      <Link
        to={ROUTES.GROUP_DETAIL(group.id)}
        onClick={onClick}
        className="block flex-1"
      >
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-16 h-16 bg-primary-100 rounded-lg flex items-center justify-center">
            <i className={`fas ${groupTypeIcons[group.type]} text-primary-600 text-2xl`}></i>
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 mb-2 truncate">
              {group.name}
            </h3>

            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <Badge variant="info" size="sm">
                {groupTypeLabels[group.type]}
              </Badge>
              {group.isActive ? (
                <Badge variant="success" size="sm">
                  Actif
                </Badge>
              ) : (
                <Badge variant="secondary" size="sm">
                  Inactif
                </Badge>
              )}
            </div>

            {group.description && (
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {group.description}
              </p>
            )}

            <div className="flex items-center gap-4 text-sm text-gray-500">
              <div className="flex items-center gap-1">
                <i className="fas fa-user text-primary-500"></i>
                <span>{group.members.length} membre{group.members.length > 1 ? 's' : ''}</span>
              </div>
              {group.conductor && (
                <div className="flex items-center gap-1">
                  <i className="fas fa-user-tie text-primary-500"></i>
                  <span>{group.conductor.firstName} {group.conductor.lastName}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </Link>
      {onEdit && (
        <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-gray-200 z-10">
          <button
            onClick={handleEditClick}
            className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
            title="Modifier"
          >
            <i className="fas fa-edit"></i>
          </button>
        </div>
      )}
    </div>
  );
}

