import { useState } from 'react';
import { Student } from '../../../../shared/types';
import { Modal, Tabs } from '../../../../shared/components';
import {
  StudentIdentityTab,
  StudentCoursesTab,
  StudentHistoryTab,
  StudentRepertoireTab,
  StudentHomeworkTab,
  StudentDocumentsTab,
  StudentPaymentsTab,
  StudentCurriculumTab,
} from '../StudentModalTabs';
import StudentInstrumentsTab from '../StudentInstrumentsTab';

interface StudentViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
}

export default function StudentViewModal({ isOpen, onClose, student }: StudentViewModalProps) {
  const [activeTab, setActiveTab] = useState('identity');

  if (!student) return null;

  const tabs = [
    {
      id: 'identity',
      label: 'Identité',
      icon: 'fa-user',
      content: <StudentIdentityTab student={student} editable={false} />,
    },
    {
      id: 'courses',
      label: 'Cours',
      icon: 'fa-book',
      content: <StudentCoursesTab student={student} editable={false} />,
    },
    {
      id: 'history',
      label: 'Historique',
      icon: 'fa-history',
      content: <StudentHistoryTab student={student} editable={false} />,
    },
    {
      id: 'repertoire',
      label: 'Répertoire',
      icon: 'fa-music',
      content: <StudentRepertoireTab student={student} editable={false} />,
    },
    {
      id: 'homework',
      label: 'Devoirs',
      icon: 'fa-tasks',
      content: <StudentHomeworkTab student={student} editable={false} />,
    },
    {
      id: 'documents',
      label: 'Documents',
      icon: 'fa-file',
      content: <StudentDocumentsTab student={student} editable={false} />,
    },
    {
      id: 'instruments',
      label: 'Instruments',
      icon: 'fa-guitar',
      content: <StudentInstrumentsTab student={student} editable={false} />,
    },
    {
      id: 'payments',
      label: 'Paiements',
      icon: 'fa-credit-card',
      content: <StudentPaymentsTab student={student} editable={false} />,
    },
    {
      id: 'curriculum',
      label: 'Cursus',
      icon: 'fa-graduation-cap',
      content: <StudentCurriculumTab student={student} editable={false} />,
    },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${student.firstName} ${student.lastName}`}
      size="xl"
    >
      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
      />
    </Modal>
  );
}

