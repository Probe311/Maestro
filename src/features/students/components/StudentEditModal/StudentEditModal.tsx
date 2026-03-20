import { useState } from 'react';
import { Student } from '../../../../shared/types';
import { Modal, Tabs, FormActionsCompact } from '../../../../shared/components';
import {
  StudentIdentityTab,
  StudentCoursesTab,
  StudentHistoryTab,
  StudentRepertoireTab,
  StudentHomeworkTab,
  StudentDocumentsTab,
} from '../StudentModalTabs';
import StudentForm from '../StudentForm/StudentForm';

interface StudentEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  student: Student | null;
}

export default function StudentEditModal({ isOpen, onClose, onSubmit, student }: StudentEditModalProps) {
  const [activeTab, setActiveTab] = useState('identity');

  if (!student) return null;

  const tabs = [
    {
      id: 'identity',
      label: 'Identité',
      icon: 'fa-user',
      content: <StudentForm student={student} onSubmit={onSubmit} onCancel={onClose} />,
    },
    {
      id: 'courses',
      label: 'Cours',
      icon: 'fa-book',
      content: <StudentCoursesTab student={student} editable={true} />,
    },
    {
      id: 'history',
      label: 'Historique',
      icon: 'fa-history',
      content: <StudentHistoryTab student={student} editable={true} />,
    },
    {
      id: 'repertoire',
      label: 'Répertoire',
      icon: 'fa-music',
      content: <StudentRepertoireTab student={student} editable={true} />,
    },
    {
      id: 'homework',
      label: 'Devoirs',
      icon: 'fa-tasks',
      content: <StudentHomeworkTab student={student} editable={true} />,
    },
    {
      id: 'documents',
      label: 'Documents',
      icon: 'fa-file',
      content: <StudentDocumentsTab student={student} editable={true} />,
    },
  ];

  // Afficher les boutons du header seulement si on n'est pas sur l'onglet identité
  // (car StudentForm a ses propres boutons)
  const showHeaderActions = activeTab !== 'identity';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Modifier l'élève"
      size="xl"
      headerActions={
        showHeaderActions ? (
          <FormActionsCompact
            onCancel={onClose}
            onSubmit={onSubmit}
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

