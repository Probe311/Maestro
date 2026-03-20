import { Room } from '../../../../shared/types';
import { Badge } from '../../../../shared/components/Badge';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../../shared/constants/routes';
import { formatEstablishment, formatRoomType, getRoomIcon, getRoomCapacityLabel, formatEquipment } from '../../../../shared/utils/roomUtils';
import { ActionButtons } from '../../../../shared/components/ActionButtons';

export interface RoomCardProps {
  room: Room;
  onClick?: () => void;
  onEdit?: (room: Room) => void;
  onDelete?: (room: Room) => void;
}

export default function RoomCard({
  room,
  onClick,
  onEdit,
  onDelete,
}: RoomCardProps) {
  const handleEditClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onEdit?.(room);
  };

  return (
    <div className="card-hover relative p-6 group flex flex-col">
      <Link
        to={ROUTES.ROOM_DETAIL(room.id)}
        onClick={onClick}
        className="block flex-1"
      >
        <div className="flex items-start justify-between mb-5">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-200 rounded-xl flex items-center justify-center shadow-sm group-hover:shadow-md transition-all duration-200">
            <i className={`fas ${getRoomIcon(room.type)} text-primary-600 text-2xl`} />
          </div>
          <div className="flex-1 ml-4">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg font-semibold text-gray-900">{room.name}</h3>
              <Badge variant="info" size="sm">
                {room.number}
              </Badge>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="primary" size="sm">
                {formatEstablishment(room.establishment)}
              </Badge>
              <Badge variant="gray" size="sm">
                {formatRoomType(room.type)}
              </Badge>
              <Badge variant={room.isAvailable ? 'success' : 'error'} size="sm">
                {room.isAvailable ? 'Disponible' : 'Indisponible'}
              </Badge>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 text-sm">
          <div className="flex items-center gap-2.5 text-gray-600">
            <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
              <i className="fas fa-users text-primary-600 text-xs" />
            </div>
            <span className="text-gray-700">{getRoomCapacityLabel(room.capacity)}</span>
          </div>

          {room.equipment && room.equipment.length > 0 && (
            <div className="flex items-start gap-2.5 text-gray-600">
              <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <i className="fas fa-tools text-gray-500 text-xs" />
              </div>
              <span className="text-gray-700">{formatEquipment(room.equipment)}</span>
            </div>
          )}
        </div>
      </Link>
      {(onEdit || onDelete) && (
        <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-gray-200 z-10">
          <ActionButtons
            actions={[
              ...(onEdit ? [{ icon: 'fa-edit', label: 'Modifier', onClick: handleEditClick, variant: 'primary' as const }] : []),
              ...(onDelete ? [{ icon: 'fa-trash', label: 'Supprimer', onClick: (e) => { e.preventDefault(); e.stopPropagation(); onDelete(room); }, variant: 'danger' as const }] : []),
            ]}
          />
        </div>
      )}
    </div>
  );
}

