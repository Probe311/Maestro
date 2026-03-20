import { useState, useRef } from 'react';
import { DocumentType, DocumentCategory } from '../../../../shared/types';
import { Button, MusicLoader } from '../../../../shared/components';

export interface DocumentUploaderProps {
  onUpload: (file: File, metadata: {
    title: string;
    type: DocumentType;
    category: DocumentCategory;
    description?: string;
    tags: string[];
  }) => Promise<void>;
  maxSize?: number; // En MB
  accept?: string;
  multiple?: boolean;
}

const typeOptions = [
  { value: DocumentType.CONTRACT, label: 'Contrat' },
  { value: DocumentType.PARTITION, label: 'Partition' },
  { value: DocumentType.ADMINISTRATIVE, label: 'Administratif' },
  { value: DocumentType.PEDAGOGICAL, label: 'Pédagogique' },
  { value: DocumentType.CERTIFICATE, label: 'Certificat' },
  { value: DocumentType.OTHER, label: 'Autre' },
];

const categoryOptions = [
  { value: DocumentCategory.STUDENT, label: 'Élève' },
  { value: DocumentCategory.TEACHER, label: 'Professeur' },
  { value: DocumentCategory.COURSE, label: 'Cours' },
  { value: DocumentCategory.GENERAL, label: 'Général' },
];

export default function DocumentUploader({
  onUpload,
  maxSize = 10,
  accept = '.pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png',
  multiple = false,
}: DocumentUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [metadata, setMetadata] = useState({
    title: '',
    type: DocumentType.OTHER as DocumentType,
    category: DocumentCategory.GENERAL as DocumentCategory,
    description: '',
    tags: '',
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      await handleFiles(files);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      await handleFiles(Array.from(files));
    }
  };

  const handleFiles = async (files: File[]) => {
    if (!metadata.title.trim()) {
      alert('Veuillez d\'abord remplir le titre du document');
      return;
    }

    const filesToUpload = multiple ? files : [files[0]];

    for (const file of filesToUpload) {
      // Vérifier la taille
      if (file.size > maxSize * 1024 * 1024) {
        alert(`Le fichier ${file.name} dépasse la taille maximale de ${maxSize}MB`);
        continue;
      }

      setUploading(true);
      setProgress(0);

      let interval: ReturnType<typeof setInterval> | null = null;
      let timeout: ReturnType<typeof setTimeout> | null = null;
      
      try {
        // Simuler la progression
        interval = setInterval(() => {
          setProgress((prev) => {
            if (prev >= 90) {
              if (interval) clearInterval(interval);
              return 90;
            }
            return prev + 10;
          });
        }, 100);

        const tags = (metadata.tags || '')
          .split(',')
          .map((tag) => tag.trim())
          .filter((tag) => tag.length > 0);

        await onUpload(file, {
          title: metadata.title,
          type: metadata.type,
          category: metadata.category,
          description: metadata.description || undefined,
          tags,
        });

        if (interval) clearInterval(interval);
        interval = null;
        setProgress(100);

        // Réinitialiser après un court délai
        timeout = setTimeout(() => {
          setProgress(0);
          setUploading(false);
          setMetadata({
            title: '',
            type: DocumentType.OTHER,
            category: DocumentCategory.GENERAL,
            description: '',
            tags: '',
          });
          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
        }, 500);
      } catch (error) {
        console.error('Erreur lors de l\'upload:', error);
        if (interval) {
          clearInterval(interval);
          interval = null;
        }
        if (timeout) {
          clearTimeout(timeout);
          timeout = null;
        }
        setUploading(false);
        setProgress(0);
        alert('Erreur lors de l\'upload du fichier');
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Métadonnées */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Titre <span className="text-error-500">*</span>
          </label>
          <input
            type="text"
            value={metadata.title}
            onChange={(e) => setMetadata({ ...metadata, title: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder="Nom du document"
            disabled={uploading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Type <span className="text-error-500">*</span>
          </label>
          <select
            value={metadata.type}
            onChange={(e) => setMetadata({ ...metadata, type: e.target.value as DocumentType })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            disabled={uploading}
          >
            {typeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Catégorie <span className="text-error-500">*</span>
          </label>
          <select
            value={metadata.category}
            onChange={(e) => setMetadata({ ...metadata, category: e.target.value as DocumentCategory })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            disabled={uploading}
          >
            {categoryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tags (séparés par des virgules)
          </label>
          <input
            type="text"
            value={metadata.tags}
            onChange={(e) => setMetadata({ ...metadata, tags: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder="tag1, tag2, tag3"
            disabled={uploading}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <textarea
          value={metadata.description}
          onChange={(e) => setMetadata({ ...metadata, description: e.target.value })}
          rows={3}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder="Description du document..."
          disabled={uploading}
        />
      </div>

      {/* Zone de drop */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          border-2 border-dashed rounded-lg p-8 text-center transition-colors
          ${isDragging ? 'border-primary-500 bg-primary-50' : 'border-gray-300'}
          ${uploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-primary-400'}
        `}
        onClick={() => !uploading && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileSelect}
          className="hidden"
          disabled={uploading}
        />

        {uploading ? (
          <div className="flex flex-col items-center">
            <MusicLoader size="md" text="Upload en cours..." />
            <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
              <div
                className="bg-primary-500 h-2 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-gray-500 mt-2">{progress}%</p>
          </div>
        ) : (
          <>
            <i className="fas fa-cloud-upload-alt text-gray-400 text-5xl mb-4" />
            <p className="text-gray-600 mb-2">
              Glissez-déposez vos fichiers ici ou cliquez pour sélectionner
            </p>
            <p className="text-sm text-gray-500">
              Taille maximale : {maxSize}MB • Formats acceptés : {accept}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

