import { Student } from '../../../../shared/types';
import { Table } from '../../../../shared/components/Table';
import { Button } from '../../../../shared/components/Button';
import { format } from 'date-fns';
import { Document } from '../../../../shared/types/document';
import { DocumentService } from '../../../documents/services/documentService';

interface StudentDocumentsTabProps {
  student: Student;
  editable?: boolean;
}

export default function StudentDocumentsTab({ student }: StudentDocumentsTabProps) {
  // Récupérer les documents de l'élève
  const allDocuments = DocumentService.getAll();
  const studentDocuments = allDocuments.filter(
    (doc: Document) =>
      doc.category === 'student' &&
      (doc.accessRights?.some((access) => access.userId === student.id) || false)
  );

  const columns = [
    {
      key: 'title',
      label: 'Nom du document',
      render: (doc: Document) => (
        <span className="font-medium">{doc.title}</span>
      ),
    },
    {
      key: 'fileName',
      label: 'Nom du fichier',
      render: (doc: Document) => doc.fileName,
    },
    {
      key: 'type',
      label: 'Type',
      render: (doc: Document) => {
        const typeLabels: Record<string, string> = {
          contract: 'Contrat',
          partition: 'Partition',
          administrative: 'Administratif',
          pedagogical: 'Pédagogique',
          certificate: 'Certificat',
          other: 'Autre',
        };
        return typeLabels[doc.type] || doc.type;
      },
    },
    {
      key: 'uploadedAt',
      label: 'Date',
      render: (doc: Document) => format(new Date(doc.uploadedAt), 'dd/MM/yyyy'),
    },
    {
      key: 'fileSize',
      label: 'Taille (Mo)',
      render: (doc: Document) => {
        const sizeInMB = doc.fileSize ? (doc.fileSize / (1024 * 1024)) : 0;
        return isNaN(sizeInMB) ? '0,00' : sizeInMB.toFixed(2).replace('.', ',');
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (doc: Document) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => window.open(doc.fileUrl, '_blank')}
        >
          <i className="fas fa-eye mr-2" />
          Consulter
        </Button>
      ),
    },
  ];

  if (studentDocuments.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <i className="fas fa-file text-4xl mb-3 opacity-50" />
        <p>Aucun document trouvé</p>
      </div>
    );
  }

  return (
    <div>
      <Table
        columns={columns}
        data={studentDocuments}
        emptyMessage="Aucun document trouvé"
      />
    </div>
  );
}

