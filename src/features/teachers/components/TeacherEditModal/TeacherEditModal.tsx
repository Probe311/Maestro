import { useState, useRef } from 'react';
import { Teacher } from '../../../../shared/types';
import { Modal, Tabs, FormActionsCompact } from '../../../../shared/components';
import TeacherForm from '../TeacherForm/TeacherForm';
import {
  TeacherProfessionalTab,
  TeacherInstrumentsTab,
  type TeacherProfessionalTabRef,
  type TeacherInstrumentsTabRef,
} from '../TeacherModalTabs';

interface TeacherEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  teacher: Teacher | null;
}

export default function TeacherEditModal({ isOpen, onClose, onSubmit, teacher }: TeacherEditModalProps) {
  const [activeTab, setActiveTab] = useState('personal');
  const professionalTabRef = useRef<TeacherProfessionalTabRef>(null);
  const instrumentsTabRef = useRef<TeacherInstrumentsTabRef>(null);

  if (!teacher) return null;

  const handleSave = () => {
    if (activeTab === 'professional' && professionalTabRef.current) {
      professionalTabRef.current.save();
    } else if (activeTab === 'instruments' && instrumentsTabRef.current) {
      instrumentsTabRef.current.save();
    }
    onSubmit();
  };

  const tabs = [
    {
      id: 'personal',
      label: 'Personnel',
      icon: 'fa-user',
      content: <TeacherForm teacher={teacher} onSubmit={onSubmit} onCancel={onClose} showOnlyPersonal={true} />,
    },
    {
      id: 'professional',
      label: 'Professionnel',
      icon: 'fa-briefcase',
      content: <TeacherProfessionalTab ref={professionalTabRef} teacher={teacher} editable={true} />,
    },
    {
      id: 'instruments',
      label: 'Instruments',
      icon: 'fa-music',
      content: <TeacherInstrumentsTab ref={instrumentsTabRef} teacher={teacher} editable={true} />,
    },
  ];

  // Afficher les boutons du header seulement si on n'est pas sur l'onglet personnel
  // (car TeacherForm a ses propres boutons)
  const showHeaderActions = activeTab !== 'personal';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Modifier le professeur"
      size="xl"
      headerActions={
        showHeaderActions ? (
          <FormActionsCompact
            onCancel={onClose}
            onSubmit={handleSave}
            submitLabel="Enregistrer"
            cancelLabel="Annuler"
          />
        ) : undefined
      }
    >
      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
      />
    </Modal>
  );
}

