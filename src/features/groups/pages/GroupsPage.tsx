import { useState, useEffect } from 'react';
import { Group } from '../../../shared/types';
import { GroupService } from '../services/groupService';
import GroupList from '../components/GroupList';
import { Button } from '../../../shared/components/Button';
import { SearchBar } from '../../../shared/components/SearchBar';
import { FilterSelect } from '../../../shared/components/FilterSelect';
import { ViewModeToggle } from '../../../shared/components/ViewModeToggle';
import { PageHeader } from '../../../shared/components/PageHeader';
import { Modal } from '../../../shared/components/Modal';
import { GroupType } from '../../../shared/types';

export default function GroupsPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [filteredGroups, setFilteredGroups] = useState<Group[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);

  useEffect(() => {
    loadGroups();
  }, []);

  useEffect(() => {
    filterGroups();
  }, [groups, searchQuery, typeFilter, activeFilter]);

  const loadGroups = () => {
    setIsLoading(true);
    const data = GroupService.getAll();
    setGroups(data);
    setIsLoading(false);
  };

  const filterGroups = () => {
    let filtered = groups;

    // Recherche
    if (searchQuery) {
      filtered = GroupService.search(searchQuery);
    }

    // Filtres
    const filters: any = {};
    if (typeFilter !== 'all') {
      filters.type = typeFilter;
    }
    if (activeFilter !== 'all') {
      filters.isActive = activeFilter === 'active';
    }

    if (Object.keys(filters).length > 0) {
      filtered = GroupService.filter(filters);
    }

    setFilteredGroups(filtered);
  };

  const handleCreate = () => {
    setEditingGroup(null);
    setIsFormOpen(true);
  };

  const handleEdit = (group: Group) => {
    setEditingGroup(group);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (groupData: any) => {
    if (editingGroup) {
      GroupService.update(editingGroup.id, groupData);
    } else {
      GroupService.create(groupData);
    }
    setIsFormOpen(false);
    setEditingGroup(null);
    loadGroups();
  };

  const typeOptions = [
    { value: 'all', label: 'Tous les types' },
    { value: GroupType.ORCHESTRA, label: 'Orchestre' },
    { value: GroupType.CHOIR, label: 'Chorale' },
    { value: GroupType.ENSEMBLE, label: 'Ensemble' },
    { value: GroupType.BAND, label: 'Harmonie' },
    { value: GroupType.QUARTET, label: 'Quatuor' },
    { value: GroupType.OTHER, label: 'Autre' },
  ];

  const activeOptions = [
    { value: 'all', label: 'Tous' },
    { value: 'active', label: 'Actifs' },
    { value: 'inactive', label: 'Inactifs' },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <i className="fas fa-spinner fa-spin text-primary-500 text-4xl" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Groupes et Ensembles"
        description="Gestion des groupes musicaux, orchestres et ensembles"
        actions={
          <Button onClick={handleCreate} variant="primary">
            <i className="fas fa-plus mr-2"></i>
            Nouveau groupe
          </Button>
        }
      />

      <div className="mt-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex-1 w-full sm:max-w-md">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Rechercher un groupe..."
            />
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <FilterSelect
              value={typeFilter}
              onChange={setTypeFilter}
              options={typeOptions}
            />
            <FilterSelect
              value={activeFilter}
              onChange={setActiveFilter}
              options={activeOptions}
            />
            <ViewModeToggle
              viewMode={viewMode}
              onViewModeChange={setViewMode}
            />
          </div>
        </div>

        <GroupList
          groups={filteredGroups}
          onEdit={handleEdit}
          viewMode={viewMode}
        />
      </div>

      {isFormOpen && (
        <Modal
          isOpen={isFormOpen}
          onClose={() => {
            setIsFormOpen(false);
            setEditingGroup(null);
          }}
          title={editingGroup ? 'Modifier le groupe' : 'Nouveau groupe'}
        >
          <div className="p-4">
            <p className="text-gray-600">
              Le formulaire de création/modification sera implémenté ici.
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
}

