import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Layout } from '../../../shared/components/Layout';
import { Table } from '../../../shared/components/Table';
import StudentSubNav from '../components/StudentSubNav';
import { StudentHistory } from '../../../shared/types/portal';

// Données mockées
const mockHistory: StudentHistory[] = [
  {
    year: '2024/2025',
    department: 'Premiers Sons',
    class: 'Parcours Initiation CP',
    teacher: 'DELEBECQUE Lou',
  },
  {
    year: '2023/2024',
    department: 'Premiers Pas',
    class: 'Eveil Musical',
    teacher: 'BERGEON Pascale',
  },
  {
    year: '2023/2024',
    department: 'Premiers Pas',
    class: 'Eveil Musical',
    teacher: 'BERGEON Pascale',
  },
  {
    year: '2022/2023',
    department: 'Premiers Pas',
    class: 'Jardin Musical',
    teacher: 'BERGEON Pascale',
  },
];

export default function StudentHistoryPage() {
  const { id } = useParams<{ id: string }>();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredHistory = mockHistory.filter((item) =>
    item.year.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.class.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.teacher.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns = [
    {
      key: 'year',
      label: 'Année',
      render: (item: StudentHistory) => item.year,
    },
    {
      key: 'department',
      label: 'Département',
      render: (item: StudentHistory) => item.department,
    },
    {
      key: 'class',
      label: 'Classe',
      render: (item: StudentHistory) => item.class,
    },
    {
      key: 'cycle',
      label: 'Cycle',
      render: (item: StudentHistory) => item.cycle || '-',
    },
    {
      key: 'teacher',
      label: 'Enseignant',
      render: (item: StudentHistory) => item.teacher,
    },
  ];

  const user = {
    firstName: 'Julien',
    lastName: 'VAISSIER',
    role: 'parent',
  };

  if (!id) return null;

  return (
    <Layout user={user}>
      <div className="mb-4">
        <select className="px-4 py-2 border border-gray-300 rounded-lg">
          <option>AGOSTINI VAISSIER Paul</option>
        </select>
      </div>

      <StudentSubNav studentId={id} />

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <Table
          columns={columns}
          data={filteredHistory}
          searchable
          searchPlaceholder="Rechercher dans l'historique..."
          onSearch={setSearchQuery}
          emptyMessage="Aucun historique trouvé"
        />
      </div>
    </Layout>
  );
}

