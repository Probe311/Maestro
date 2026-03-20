import { Group } from '../../../../shared/types';
import GroupCard from '../GroupCard';
import { EmptyState } from '../../../../shared/components/EmptyState';

export interface GroupListProps {
  groups: Group[];
  onEdit?: (group: Group) => void;
  onDelete?: (group: Group) => void;
  viewMode?: 'grid' | 'list';
}

export default function GroupList({
  groups,
  onEdit,
  onDelete,
  viewMode = 'grid',
}: GroupListProps) {
  if (groups.length === 0) {
    return (
      <EmptyState
        icon="fa-users"
        title="Aucun groupe"
        description="Aucun groupe musical n'a été créé pour le moment."
      />
    );
  }

  if (viewMode === 'grid') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {groups.map((group) => (
          <GroupCard
            key={group.id}
            group={group}
            onEdit={onEdit}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <GroupCard
          key={group.id}
          group={group}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
}

