import { useState, useEffect } from 'react';
import { Document } from '../../../shared/types';
import { DocumentService } from '../services/documentService';
import { DocumentList } from '../components/DocumentList';
import { Button, Modal, useToast } from '../../../shared/components';
import DocumentUploader from '../components/DocumentUploader/DocumentUploader';
import { DocumentViewer } from '../components/DocumentViewer';
import { DocumentAccessModal } from '../components/DocumentAccessModal';
import { useAuthStore } from '../../../shared/store/authStore';
import { DocumentType, DocumentCategory, DocumentPermission, UserRole } from '../../../shared/types';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [isAccessModalOpen, setIsAccessModalOpen] = useState(false);
  const { user } = useAuthStore();
  const toast = useToast();

  const loadDocuments = () => {
    setIsLoading(true);
    const data = DocumentService.getAll();
    setDocuments(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleUpload = async (
    file: File,
    metadata: {
      title: string;
      type: DocumentType;
      category: DocumentCategory;
      description?: string;
      tags: string[];
    }
  ) => {
    // En production, uploader le fichier vers un serveur
    // Pour l'instant, créer un objet URL local
    const fileUrl = URL.createObjectURL(file);

    const newDocument = DocumentService.create({
      title: metadata.title,
      type: metadata.type,
      category: metadata.category,
      fileUrl,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      uploadedBy: user?.id || '',
      description: metadata.description,
      tags: metadata.tags,
      accessRights: [
        {
          id: Math.random().toString(36).substring(2, 15),
          documentId: '',
          role: UserRole.ADMIN,
          permission: DocumentPermission.READ,
        },
      ],
      isArchived: false,
    });

    loadDocuments();
    toast.success('Document uploadé avec succès');
  };

  const handleView = (document: Document) => {
    setSelectedDocument(document);
    setIsViewerOpen(true);
  };

  const handleManageAccess = (document: Document) => {
    setSelectedDocument(document);
    setIsAccessModalOpen(true);
  };

  const handleArchive = (document: Document) => {
    if (window.confirm('Êtes-vous sûr de vouloir archiver ce document ?')) {
      DocumentService.archive(document.id);
      loadDocuments();
      toast.success('Document archivé avec succès');
    }
  };

  const handleRestore = (document: Document) => {
    DocumentService.restore(document.id);
    loadDocuments();
    toast.success('Document restauré avec succès');
  };

  const handleDelete = (document: Document) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce document ? Cette action est irréversible.')) {
      DocumentService.delete(document.id);
      loadDocuments();
      toast.success('Document supprimé avec succès');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <i className="fas fa-spinner fa-spin text-primary-500 text-4xl" />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Gestion des Documents</h1>
            <p className="text-gray-600 text-lg">
              Gérez tous les documents du conservatoire
            </p>
          </div>
          <Button
            variant="primary"
            icon="fa-upload"
            onClick={() => setIsUploadOpen(true)}
          >
            Uploader un document
          </Button>
        </div>
      </div>

      <DocumentList
        documents={documents}
        onRefresh={loadDocuments}
        onView={handleView}
        onManageAccess={handleManageAccess}
        onArchive={handleArchive}
        onRestore={handleRestore}
        onDelete={handleDelete}
      />

      {/* Modal d'upload */}
      <Modal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        title="Uploader un document"
        size="lg"
      >
        <DocumentUploader onUpload={handleUpload} />
      </Modal>

      {/* Modal de visualisation */}
      {selectedDocument && (
        <DocumentViewer
          document={selectedDocument}
          isOpen={isViewerOpen}
          onClose={() => {
            setIsViewerOpen(false);
            setSelectedDocument(null);
          }}
        />
      )}

      {/* Modal de gestion des droits d'accès */}
      {selectedDocument && (
        <DocumentAccessModal
          document={selectedDocument}
          isOpen={isAccessModalOpen}
          onClose={() => {
            setIsAccessModalOpen(false);
            setSelectedDocument(null);
          }}
          onUpdate={loadDocuments}
        />
      )}
    </div>
  );
}

