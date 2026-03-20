import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Layout } from '../../../shared/components/Layout';
import { Table } from '../../../shared/components/Table';
import StudentSubNav from '../components/StudentSubNav';
import { RepertoireItem } from '../../../shared/types/portal';
import { format } from 'date-fns';

// Données mockées
const mockRepertoire: RepertoireItem[] = [
  {
    id: '1',
    repertoire: '2025-12-17 Noël #2',
    date: new Date('2025-12-17'),
    pieces: 'TradiNoGradi',
    duration: '03:00',
  },
  {
    id: '2',
    repertoire: '2025-06-11 Parcours',
    date: new Date('2025-06-11'),
    pieces: 'La Patrouille des éléphants; Marguerite; Gelée; Pepito; Pomme; Dodo mon baba;K-you k-yaw; Lougaragou',
    duration: '20:00',
  },
  {
    id: '3',
    repertoire: '2024-12-17 Noël #1',
    date: new Date('2024-12-17'),
    pieces: 'Gelée; Marguerite',
    duration: '05:00',
  },
];

export default function StudentRepertoirePage() {
  const { id } = useParams<{ id: string }>();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRepertoire = mockRepertoire.filter((item) =>
    (item.repertoire?.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (item.pieces?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const columns = [
    {
      key: 'repertoire',
      label: 'Répertoire',
      render: (item: RepertoireItem) => (
        <span className="font-medium">{item.repertoire}</span>
      ),
    },
    {
      key: 'date',
      label: 'Date',
      render: (item: RepertoireItem) => format(item.date, 'dd/MM/yyyy'),
    },
    {
      key: 'pieces',
      label: 'Morceau',
      render: (item: RepertoireItem) => (
        <span className="text-sm">{item.pieces}</span>
      ),
    },
    {
      key: 'duration',
      label: 'Durée',
      render: (item: RepertoireItem) => item.duration,
    },
    {
      key: 'comment',
      label: 'Commentaire',
      render: (item: RepertoireItem) => item.comment || '-',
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
          data={filteredRepertoire}
          searchable
          searchPlaceholder="Rechercher dans le répertoire..."
          onSearch={setSearchQuery}
          emptyMessage="Aucun répertoire trouvé"
        />
      </div>
    </Layout>
  );
}

