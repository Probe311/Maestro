import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Group, GroupType } from '../../../shared/types';
import { GroupService } from '../services/groupService';
import { PageHeaderWithBack } from '../../../shared/components/PageHeaderWithBack';
import { Tabs } from '../../../shared/components/Tabs';
import { Card } from '../../../shared/components/Card';
import { Badge } from '../../../shared/components/Badge';
import { ROUTES } from '../../../shared/constants/routes';

export default function GroupDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [group, setGroup] = useState<Group | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadGroup(id);
    }
  }, [id]);

  const loadGroup = (groupId: string) => {
    setIsLoading(true);
    const data = GroupService.getById(groupId);
    setGroup(data);
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <i className="fas fa-spinner fa-spin text-primary-500 text-4xl" />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Groupe introuvable</p>
      </div>
    );
  }

  const groupTypeLabels: Record<GroupType, string> = {
    [GroupType.ORCHESTRA]: 'Orchestre',
    [GroupType.CHOIR]: 'Chorale',
    [GroupType.ENSEMBLE]: 'Ensemble',
    [GroupType.BAND]: 'Harmonie',
    [GroupType.QUARTET]: 'Quatuor',
    [GroupType.OTHER]: 'Autre',
  };

  const tabs = [
    { id: 'info', label: 'Informations', icon: 'fa-info-circle' },
    { id: 'members', label: 'Membres', icon: 'fa-users' },
    { id: 'rehearsals', label: 'Répétitions', icon: 'fa-calendar' },
    { id: 'concerts', label: 'Concerts', icon: 'fa-music' },
    { id: 'sheetMusic', label: 'Partitions', icon: 'fa-book' },
  ];

  return (
    <div>
      <PageHeaderWithBack
        title={group.name}
        backTo={ROUTES.GROUPS}
      />

      <div className="mt-6">
        <Card className="mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-2xl font-bold text-gray-900">{group.name}</h2>
                {group.isActive ? (
                  <Badge variant="success">Actif</Badge>
                ) : (
                  <Badge variant="secondary">Inactif</Badge>
                )}
              </div>
              <Badge variant="info">{groupTypeLabels[group.type]}</Badge>
            </div>
          </div>

          {group.description && (
            <p className="text-gray-600 mb-4">{group.description}</p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div>
              <p className="text-sm text-gray-500 mb-1">Chef d'orchestre</p>
              <p className="font-medium">
                {group.conductor.firstName} {group.conductor.lastName}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Nombre de membres</p>
              <p className="font-medium">{group.members.length}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Date de création</p>
              <p className="font-medium">
                {new Date(group.startDate).toLocaleDateString('fr-FR')}
              </p>
            </div>
          </div>
        </Card>

        <Tabs tabs={tabs} defaultTab="info">
          <div id="info">
            <Card title="Informations générales">
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Type</p>
                  <p className="font-medium">{groupTypeLabels[group.type]}</p>
                </div>
                {group.room && (
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Salle</p>
                    <p className="font-medium">{group.room.name}</p>
                  </div>
                )}
              </div>
            </Card>
          </div>

          <div id="members">
            <Card title="Membres">
              {group.members.length === 0 ? (
                <p className="text-gray-600">Aucun membre</p>
              ) : (
                <div className="space-y-2">
                  {group.members.map((member) => (
                    <div key={member.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <div>
                        <p className="font-medium">
                          {member.student.firstName} {member.student.lastName}
                        </p>
                        <p className="text-sm text-gray-500">{member.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <div id="rehearsals">
            <Card title="Répétitions">
              <p className="text-gray-600">Liste des répétitions à implémenter</p>
            </Card>
          </div>

          <div id="concerts">
            <Card title="Concerts">
              <p className="text-gray-600">Liste des concerts à implémenter</p>
            </Card>
          </div>

          <div id="sheetMusic">
            <Card title="Partitions">
              <p className="text-gray-600">Bibliothèque de partitions à implémenter</p>
            </Card>
          </div>
        </Tabs>
      </div>
    </div>
  );
}

