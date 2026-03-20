import { useState } from 'react';
import { Layout } from '../../../shared/components/Layout';
import { Table } from '../../../shared/components/Table';
import { Button } from '../../../shared/components/Button';
import FamilySubNav from '../components/FamilySubNav';
import { PortalDocument } from '../../../shared/types/portal';
import { format } from 'date-fns';

// Données mockées
const mockDocuments: PortalDocument[] = [
  {
    id: '1',
    documentName: 'RIB (pour 1ère demande de prélèvement)',
    fileName: 'rib.pdf',
    uploadDate: new Date('2025-06-19'),
    uploadTime: '10:00',
    size: 0.36,
    status: 'Validé',
    fileUrl: '#',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    documentName: 'Attestation CAF ou Avis d\'imposition si non Allocataire CAF',
    fileName: 'caf.pdf',
    uploadDate: new Date('2025-06-19'),
    uploadTime: '09:59',
    size: 0.09,
    status: 'Validé',
    fileUrl: '#',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '3',
    documentName: 'Mandat prélèvement (pour 1ère demande de prélèvement)',
    fileName: '-',
    uploadDate: new Date(),
    uploadTime: '-',
    size: 0,
    status: 'A fournir',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '4',
    documentName: 'Fiche Tarif Famille',
    fileName: '-',
    uploadDate: new Date(),
    uploadTime: '-',
    size: 0,
    status: 'A fournir',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export default function FamilyDocumentsPage() {
  const [documents, setDocuments] = useState<PortalDocument[]>(mockDocuments);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDocuments = documents.filter((doc) =>
    doc.documentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.fileName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns = [
    {
      key: 'documentName',
      label: 'Nom du document',
      render: (doc: PortalDocument) => (
        <span className="font-medium">{doc.documentName}</span>
      ),
    },
    {
      key: 'fileName',
      label: 'Nom du fichier',
      render: (doc: PortalDocument) => doc.fileName,
    },
    {
      key: 'date',
      label: 'Date',
      render: (doc: PortalDocument) =>
        doc.uploadDate && doc.uploadDate.getTime() > 0
          ? format(doc.uploadDate, 'dd/MM/yyyy')
          : '-',
    },
    {
      key: 'time',
      label: 'Heure',
      render: (doc: PortalDocument) => doc.uploadTime,
    },
    {
      key: 'size',
      label: 'Taille (Mo)',
      render: (doc: PortalDocument) => doc.size.toFixed(2).replace('.', ','),
    },
    {
      key: 'status',
      label: 'Etat',
      render: (doc: PortalDocument) => {
        const statusColors = {
          'Validé': 'bg-success-100 text-success-700',
          'A fournir': 'bg-warning-100 text-warning-700',
          'En attente': 'bg-gray-100 text-gray-700',
        };
        return (
          <span
            className={`px-2 py-1 rounded text-xs font-medium ${
              statusColors[doc.status as keyof typeof statusColors] || ''
            }`}
          >
            {doc.status}
          </span>
        );
      },
    },
    {
      key: 'view',
      label: 'Consulter',
      render: (doc: PortalDocument) =>
        doc.status === 'Validé' && doc.fileUrl ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(doc.fileUrl, '_blank')}
          >
            Afficher
          </Button>
        ) : (
          <span className="text-gray-400">-</span>
        ),
    },
  ];

  const user = {
    firstName: 'Julien',
    lastName: 'VAISSIER',
    role: 'parent',
  };

  return (
    <Layout user={user}>
      <FamilySubNav />
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-3xl font-bold text-info-600 mb-2 border-b-2 border-info-600 pb-2">
          Documents
        </h1>
        <p className="text-gray-600 mb-6">Pièces à fournir</p>

        <div className="mb-6 space-y-4">
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">
              UNIQUEMENT pour les mineurs domiciliés à Gradignan :
            </h3>
            <ul className="list-disc list-inside text-gray-700 ml-4">
              <li>
                dernière attestation CAF si famille allocataire ou les 2 premières pages du dernier avis d'imposition pour les non allocataires CAF.
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">
              POUR TOUS les élèves :
            </h3>
            <ul className="list-disc list-inside text-gray-700 ml-4">
              <li>Photo récente (jpeg)</li>
            </ul>
          </div>
        </div>

        <div className="mb-4">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Pièces à fournir - Famille
          </h2>

          <Table
            columns={columns}
            data={filteredDocuments}
            searchable
            searchPlaceholder="Rechercher un document..."
            onSearch={setSearchQuery}
            emptyMessage="Aucun document trouvé"
          />

          <div className="mt-4 text-sm text-gray-600">
            La taille maximale autorisée pour chaque pièce justificative est fixée à 2 Mo. 
            Seul l'import de document PDF ou d'image est possible (formats acceptés : .pdf, .jpg, .jpeg, .png).
          </div>

          <div className="mt-6 flex gap-4">
            <Button variant="secondary">
              <i className="fas fa-upload mr-2" />
              Importer
            </Button>
            <Button variant="secondary">
              <i className="fas fa-trash mr-2" />
              Supprimer
            </Button>
            <Button>
              <i className="fas fa-check mr-2" />
              Valider
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}

