import { Student } from '../../../../shared/types';
import { Table } from '../../../../shared/components/Table';
import { format } from 'date-fns';

interface StudentRepertoireTabProps {
  student: Student;
  editable?: boolean;
}

interface RepertoireItem {
  id: string;
  repertoire: string;
  date: Date;
  pieces: string;
  duration: string;
  comment?: string;
}

// Données mockées - À remplacer par des données réelles depuis un service
const mockRepertoire: RepertoireItem[] = [];

export default function StudentRepertoireTab({ student: _student, editable: _editable = false }: StudentRepertoireTabProps) {
  // Pour l'instant, utiliser des données mockées
  // TODO: Remplacer par un service qui récupère le répertoire de l'élève
  const repertoire = mockRepertoire;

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

  if (repertoire.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <i className="fas fa-music text-4xl mb-3 opacity-50" />
        <p>Aucun répertoire trouvé</p>
      </div>
    );
  }

  return (
    <div>
      <Table
        columns={columns}
        data={repertoire}
        emptyMessage="Aucun répertoire trouvé"
      />
    </div>
  );
}

