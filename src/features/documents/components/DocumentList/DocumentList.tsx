import { useState, useMemo } from 'react';
import { Document, DocumentType, DocumentCategory } from '../../../../shared/types';
import { DocumentService } from '../../services/documentService';
import { DocumentCard } from '../DocumentCard';
import { Button } from '../../../../shared/components/Button';
import { useDebounce } from '../../../../shared/hooks/useDebounce';

export interface DocumentListProps {
  documents: Document[];
  onRefresh?: () => void;
  onView?: (document: Document) => void;
  onManageAccess?: (document: Document) => void;
  onArchive?: (document: Document) => void;
  onRestore?: (document: Document) => void;
  onDelete?: (document: Document) => void;
}

const typeOptions = [
  { value: 'all', label: 'Tous les types' },
  { value: DocumentType.CONTRACT, label: 'Contrat' },
  { value: DocumentType.PARTITION, label: 'Partition' },
  { value: DocumentType.ADMINISTRATIVE, label: 'Administratif' },
  { value: DocumentType.PEDAGOGICAL, label: 'Pédagogique' },
  { value: DocumentType.CERTIFICATE, label: 'Certificat' },
  { value: DocumentType.OTHER, label: 'Autre' },
];

const categoryOptions = [
  { value: 'all', label: 'Toutes les catégories' },
  { value: DocumentCategory.STUDENT, label: 'Élève' },
  { value: DocumentCategory.TEACHER, label: 'Professeur' },
  { value: DocumentCategory.COURSE, label: 'Cours' },
  { value: DocumentCategory.GENERAL, label: 'Général' },
];

export default function DocumentList({
  documents,
  onRefresh,
  onView,
  onManageAccess,
  onArchive,
  onRestore,
  onDelete,
}: DocumentListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showArchived, setShowArchived] = useState(false);

  const debouncedSearch = useDebounce(searchQuery, 300);

  const filteredDocuments = useMemo(() => {
    let filtered = documents;

    // Recherche
    if (debouncedSearch) {
      const lowerQuery = debouncedSearch.toLowerCase();
      filtered = filtered.filter(
        (document) =>
          document.title.toLowerCase().includes(lowerQuery) ||
          document.description?.toLowerCase().includes(lowerQuery) ||
          (document.tags && document.tags.some((tag) => tag.toLowerCase().includes(lowerQuery)))
      );
    }

    // Filtre par type
    if (selectedType !== 'all') {
      filtered = filtered.filter((d) => d.type === selectedType);
    }

    // Filtre par catégorie
    if (selectedCategory !== 'all') {
      filtered = filtered.filter((d) => d.category === selectedCategory);
    }

    // Filtre archivés
    if (!showArchived) {
      filtered = filtered.filter((d) => !d.isArchived);
    }

    return filtered;
  }, [documents, debouncedSearch, selectedType, selectedCategory, showArchived]);

  return (
    <div>
      {/* Barre de recherche et filtres */}
      <div className="card p-5 mb-6">
        <div className="flex flex-col gap-4">
          {/* Recherche */}
          <div className="relative">
            <i className="fas fa-search absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un document..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-modern w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Filtre type */}
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="input-modern px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white"
            >
              {typeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {/* Filtre catégorie */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="input-modern px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white"
            >
              {categoryOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {/* Filtre archivés */}
            <label className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                checked={showArchived}
                onChange={(e) => setShowArchived(e.target.checked)}
                className="rounded"
              />
              <span className="text-sm text-gray-700">Afficher les archivés</span>
            </label>
          </div>
        </div>
      </div>

      {/* Résultats */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-gray-600">
          {filteredDocuments.length} document{filteredDocuments.length > 1 ? 's' : ''} trouvé
          {filteredDocuments.length !== documents.length ? ` sur ${documents.length}` : ''}
        </p>
        {onRefresh && (
          <Button variant="outline" size="sm" icon="fa-sync" onClick={onRefresh}>
            Actualiser
          </Button>
        )}
      </div>

      {/* Liste des documents */}
      {filteredDocuments.length === 0 ? (
        <div className="card p-12 text-center">
          <i className="fas fa-file text-gray-300 text-6xl mb-4" />
          <p className="text-gray-600 text-lg mb-2">Aucun document trouvé</p>
          <p className="text-gray-500 text-sm">
            {searchQuery || selectedType !== 'all' || selectedCategory !== 'all'
              ? 'Essayez de modifier vos critères de recherche'
              : 'Commencez par ajouter un document'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocuments.map((document) => (
            <DocumentCard
              key={document.id}
              document={document}
              onView={onView}
              onManageAccess={onManageAccess}
              onArchive={onArchive}
              onRestore={onRestore}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

