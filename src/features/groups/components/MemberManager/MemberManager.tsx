import { useState, useEffect } from 'react';
import { Group, GroupMember, MemberRole, Student, Instrument } from '../../../../shared/types';
import { GroupService } from '../../services/groupService';
import { StudentService } from '../../../students/services/studentService';
import { InstrumentService } from '../../../instruments/services/instrumentService';
import { Modal, Button, FormField, Select, Badge } from '../../../../shared/components';
import { useToast } from '../../../../shared/components/Toast';

export interface MemberManagerProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
  onSuccess?: () => void;
}

const memberRoleLabels: Record<MemberRole, string> = {
  [MemberRole.CONDUCTOR]: 'Chef',
  [MemberRole.CONCERTMASTER]: 'Premier violon',
  [MemberRole.MEMBER]: 'Membre',
  [MemberRole.SOLOIST]: 'Soliste',
  [MemberRole.SUBSTITUTE]: 'Remplaçant',
};

const memberRoleOptions = Object.entries(memberRoleLabels).map(([value, label]) => ({
  value,
  label,
}));

export default function MemberManager({
  isOpen,
  onClose,
  groupId,
  onSuccess,
}: MemberManagerProps) {
  const toast = useToast();
  const [group, setGroup] = useState<Group | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newMemberData, setNewMemberData] = useState({
    studentId: '',
    role: MemberRole.MEMBER,
    instrumentId: '',
  });

  useEffect(() => {
    if (isOpen && groupId) {
      loadData();
    }
  }, [isOpen, groupId]);

  const loadData = () => {
    const groupData = GroupService.getById(groupId);
    if (!groupData) {
      toast.error('Groupe introuvable');
      onClose();
      return;
    }

    setGroup(groupData);
    const allStudents = StudentService.getAll();
    const allInstruments = InstrumentService.getAll();
    setStudents(allStudents);
    setInstruments(allInstruments);
  };

  const handleAddMember = () => {
    if (!newMemberData.studentId) {
      toast.error('Veuillez sélectionner un élève');
      return;
    }

    if (!group) return;

    // Vérifier si l'élève est déjà membre
    if (group.members.some(m => m.studentId === newMemberData.studentId && !m.leaveDate)) {
      toast.error('Cet élève est déjà membre du groupe');
      return;
    }

    try {
      const student = students.find(s => s.id === newMemberData.studentId);
      if (!student) {
        toast.error('Élève introuvable');
        return;
      }

      const newMember: Omit<GroupMember, 'id' | 'groupId' | 'student'> = {
        studentId: newMemberData.studentId,
        role: newMemberData.role,
        instrumentId: newMemberData.instrumentId || undefined,
        joinDate: new Date(),
      };

      // Ajouter le membre via le service
      const updatedMembers = [...group.members, {
        ...newMember,
        id: Math.random().toString(36).substring(2, 15),
        groupId: group.id,
        student,
      }];

      GroupService.update(groupId, { members: updatedMembers });
      toast.success('Membre ajouté au groupe');
      setNewMemberData({
        studentId: '',
        role: MemberRole.MEMBER,
        instrumentId: '',
      });
      setIsAdding(false);
      loadData();
      onSuccess?.();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de l\'ajout du membre';
      toast.error(errorMessage);
    }
  };

  const handleRemoveMember = (memberId: string) => {
    if (!group) return;

    const updatedMembers = group.members.map(m =>
      m.id === memberId ? { ...m, leaveDate: new Date() } : m
    );
    GroupService.update(groupId, { members: updatedMembers });
    toast.success('Membre retiré du groupe');
    loadData();
    onSuccess?.();
  };

  const handleUpdateMember = (memberId: string, updates: Partial<GroupMember>) => {
    if (!group) return;

    const updatedMembers = group.members.map(m =>
      m.id === memberId ? { ...m, ...updates } : m
    );
    GroupService.update(groupId, { members: updatedMembers });
    toast.success('Membre mis à jour');
    loadData();
    onSuccess?.();
  };

  if (!group) {
    return null;
  }

  const activeMembers = group.members.filter(m => !m.leaveDate);
  const studentOptions = students
    .filter(s => !activeMembers.some(m => m.studentId === s.id))
    .map(s => ({
      value: s.id,
      label: `${s.firstName} ${s.lastName}`,
    }));

  const instrumentOptions = instruments.map(i => ({
    value: i.id,
    label: i.name,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Gestion des membres"
      size="lg"
      footer={
        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Fermer
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Liste des membres */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900">
              Membres actifs ({activeMembers.length})
            </h3>
            {!isAdding && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAdding(true)}
                icon="fa-plus"
              >
                Ajouter un membre
              </Button>
            )}
          </div>

          {activeMembers.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <i className="fas fa-users text-4xl mb-4 text-gray-400" />
              <p>Aucun membre dans le groupe</p>
            </div>
          ) : (
            <div className="space-y-2">
              {activeMembers.map((member) => {
                const instrument = member.instrumentId
                  ? instruments.find(i => i.id === member.instrumentId)
                  : null;

                return (
                  <div
                    key={member.id}
                    className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-semibold text-gray-900">
                            {member.student.firstName} {member.student.lastName}
                          </span>
                          <Badge variant="info" size="sm">
                            {memberRoleLabels[member.role]}
                          </Badge>
                          {instrument && (
                            <Badge variant="secondary" size="sm">
                              {instrument.name}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 mt-2">
                          <Select
                            value={member.role}
                            onChange={(value) =>
                              handleUpdateMember(member.id, { role: value as MemberRole })
                            }
                            options={memberRoleOptions}
                            className="w-40"
                          />
                          <Select
                            value={member.instrumentId || ''}
                            onChange={(value) =>
                              handleUpdateMember(member.id, { instrumentId: value || undefined })
                            }
                            options={[
                              { value: '', label: 'Aucun instrument' },
                              ...instrumentOptions,
                            ]}
                            className="w-48"
                          />
                        </div>
                        {member.notes && (
                          <p className="text-sm text-gray-600 mt-2">{member.notes}</p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveMember(member.id)}
                        icon="fa-trash"
                        className="text-error-600"
                      >
                        Retirer
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Formulaire d'ajout */}
        {isAdding && (
          <div className="bg-primary-50 border-2 border-primary-200 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-3">Ajouter un membre</h4>
            <div className="space-y-4">
              <FormField label="Élève" required>
                <Select
                  value={newMemberData.studentId}
                  onChange={(value) =>
                    setNewMemberData(prev => ({ ...prev, studentId: value }))
                  }
                  options={[
                    { value: '', label: 'Sélectionner un élève' },
                    ...studentOptions,
                  ]}
                />
              </FormField>

              <FormField label="Rôle">
                <Select
                  value={newMemberData.role}
                  onChange={(value) =>
                    setNewMemberData(prev => ({ ...prev, role: value as MemberRole }))
                  }
                  options={memberRoleOptions}
                />
              </FormField>

              <FormField label="Instrument">
                <Select
                  value={newMemberData.instrumentId}
                  onChange={(value) =>
                    setNewMemberData(prev => ({ ...prev, instrumentId: value }))
                  }
                  options={[
                    { value: '', label: 'Aucun instrument' },
                    ...instrumentOptions,
                  ]}
                />
              </FormField>

              <div className="flex gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleAddMember}
                  icon="fa-check"
                >
                  Ajouter
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsAdding(false);
                    setNewMemberData({
                      studentId: '',
                      role: MemberRole.MEMBER,
                      instrumentId: '',
                    });
                  }}
                >
                  Annuler
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Historique des membres */}
        {group.members.filter(m => m.leaveDate).length > 0 && (
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">
              Anciens membres ({group.members.filter(m => m.leaveDate).length})
            </h3>
            <div className="space-y-2">
              {group.members
                .filter(m => m.leaveDate)
                .map((member) => (
                  <div
                    key={member.id}
                    className="bg-gray-100 rounded-lg p-3 border border-gray-200 opacity-75"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-medium text-gray-700">
                          {member.student.firstName} {member.student.lastName}
                        </span>
                        <span className="text-sm text-gray-500 ml-2">
                          (a quitté le {new Date(member.leaveDate!).toLocaleDateString('fr-FR')})
                        </span>
                      </div>
                      <Badge variant="secondary" size="sm">
                        {memberRoleLabels[member.role]}
                      </Badge>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

