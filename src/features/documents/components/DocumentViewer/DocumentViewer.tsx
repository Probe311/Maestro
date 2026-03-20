import { useState } from 'react';
import { Document } from '../../../../shared/types';
import { Modal } from '../../../../shared/components';
import { Button } from '../../../../shared/components/Button';

export interface DocumentViewerProps {
  document: Document;
  isOpen: boolean;
  onClose: () => void;
}

export default function DocumentViewer({ document, isOpen, onClose }: DocumentViewerProps) {
  const [error, setError] = useState<string | null>(null);

  const isImage = (mimeType: string): boolean => {
    return mimeType.startsWith('image/');
  };

  const isPDF = (mimeType: string): boolean => {
    return mimeType === 'application/pdf';
  };

  const handleDownload = () => {
    const link = window.document.createElement('a');
    link.href = document.fileUrl;
    link.download = document.fileName;
    window.document.body.appendChild(link);
    link.click();
    window.document.body.removeChild(link);
  };

  const renderContent = () => {
    if (error) {
      return (
        <div className="flex flex-col items-center justify-center p-12 text-center">
          <i className="fas fa-exclamation-triangle text-error-500 text-5xl mb-4" />
          <p className="text-error-600 font-medium mb-2">Erreur de chargement</p>
          <p className="text-gray-600 text-sm">{error}</p>
          <Button
            variant="outline"
            onClick={handleDownload}
            className="mt-4"
            icon="fa-download"
          >
            Télécharger le fichier
          </Button>
        </div>
      );
    }

    if (isImage(document.mimeType)) {
      return (
        <div className="flex items-center justify-center p-4 bg-gray-50 rounded-lg">
          <img
            src={document.fileUrl}
            alt={document.title}
            className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-lg"
            onError={() => setError('Impossible de charger l\'image')}
          />
        </div>
      );
    }

    if (isPDF(document.mimeType)) {
      return (
        <div className="w-full h-[70vh] border border-gray-200 rounded-lg overflow-hidden">
          <iframe
            src={document.fileUrl}
            className="w-full h-full"
            title={document.title}
            onError={() => setError('Impossible de charger le PDF')}
          />
        </div>
      );
    }

    // Pour les autres types de fichiers, afficher un message avec option de téléchargement
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <i className="fas fa-file text-primary-500 text-5xl mb-4" />
        <p className="text-gray-700 font-medium mb-2">
          Aperçu non disponible pour ce type de fichier
        </p>
        <p className="text-gray-600 text-sm mb-4">
          Type de fichier : {document.mimeType}
        </p>
        <Button
          variant="primary"
          onClick={handleDownload}
          icon="fa-download"
        >
          Télécharger le fichier
        </Button>
      </div>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={document.title}
      size="xl"
    >
      <div className="space-y-4">
        {/* Informations du document */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600 font-medium">Type :</span>
              <span className="ml-2 text-gray-900">{document.type}</span>
            </div>
            <div>
              <span className="text-gray-600 font-medium">Catégorie :</span>
              <span className="ml-2 text-gray-900">{document.category}</span>
            </div>
            <div>
              <span className="text-gray-600 font-medium">Taille :</span>
              <span className="ml-2 text-gray-900">
                {(document.fileSize / (1024 * 1024)).toFixed(2)} MB
              </span>
            </div>
            <div>
              <span className="text-gray-600 font-medium">Date d'upload :</span>
              <span className="ml-2 text-gray-900">
                {new Date(document.uploadedAt).toLocaleDateString('fr-FR')}
              </span>
            </div>
          </div>
          {document.description && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <span className="text-gray-600 font-medium">Description :</span>
              <p className="text-gray-900 mt-1">{document.description}</p>
            </div>
          )}
          {document.tags && document.tags.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <span className="text-gray-600 font-medium">Tags :</span>
              <div className="flex flex-wrap gap-2 mt-1">
                {document.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-primary-100 text-primary-700 rounded text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Contenu du document */}
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          {renderContent()}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <Button variant="outline" onClick={onClose}>
            Fermer
          </Button>
          <Button variant="primary" onClick={handleDownload} icon="fa-download">
            Télécharger
          </Button>
        </div>
      </div>
    </Modal>
  );
}

