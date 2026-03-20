import { Document, DocumentType, DocumentCategory } from '../../../../shared/types';
import { Badge } from '../../../../shared/components/Badge';
import { Button } from '../../../../shared/components/Button';
import { useAuthStore } from '../../../../shared/store/authStore';
import { UserRole } from '../../../../shared/types';

export interface DocumentCardProps {
  document: Document;
  onView?: (document: Document) => void;
  onManageAccess?: (document: Document) => void;
  onArchive?: (document: Document) => void;
  onRestore?: (document: Document) => void;
  onDelete?: (document: Document) => void;
}

const typeLabels: Record<DocumentType, string> = {
  [DocumentType.CONTRACT]: 'Contrat',
  [DocumentType.PARTITION]: 'Partition',
  [DocumentType.ADMINISTRATIVE]: 'Administratif',
  [DocumentType.PEDAGOGICAL]: 'Pédagogique',
  [DocumentType.CERTIFICATE]: 'Certificat',
  [DocumentType.OTHER]: 'Autre',
};

const categoryLabels: Record<DocumentCategory, string> = {
  [DocumentCategory.STUDENT]: 'Élève',
  [DocumentCategory.TEACHER]: 'Professeur',
  [DocumentCategory.COURSE]: 'Cours',
  [DocumentCategory.GENERAL]: 'Général',
};

const typeIcons: Record<DocumentType, string> = {
  [DocumentType.CONTRACT]: 'fa-file-contract',
  [DocumentType.PARTITION]: 'fa-music',
  [DocumentType.ADMINISTRATIVE]: 'fa-file-alt',
  [DocumentType.PEDAGOGICAL]: 'fa-book',
  [DocumentType.CERTIFICATE]: 'fa-certificate',
  [DocumentType.OTHER]: 'fa-file',
};

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

export default function DocumentCard({
  document,
  onView,
  onManageAccess,
  onArchive,
  onRestore,
  onDelete,
}: DocumentCardProps) {
  const { user } = useAuthStore();
  const canManage = user?.role === UserRole.ADMIN || user?.role === UserRole.SUPERADMIN;

  return (
    <div className="block bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-4 flex-1">
          <div className="w-16 h-16 bg-primary-100 rounded-lg flex items-center justify-center">
            <i className={`fas ${typeIcons[document.type]} text-primary-600 text-3xl`} />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">{document.title}</h3>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="primary" size="sm">
                {typeLabels[document.type]}
              </Badge>
              <Badge variant="gray" size="sm">
                {categoryLabels[document.category]}
              </Badge>
              {document.isArchived && (
                <Badge variant="gray" size="sm">
                  Archivé
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {document.description && (
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{document.description}</p>
      )}

      <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
        <div className="flex items-center gap-4">
          <span>{formatFileSize(document.fileSize)}</span>
          <span>
            {new Date(document.uploadedAt).toLocaleDateString('fr-FR')}
          </span>
        </div>
        {document.tags.length > 0 && (
          <div className="flex items-center gap-1">
            <i className="fas fa-tags" />
            <span>{document.tags.length}</span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
        {onView && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => onView(document)}
            icon="fa-eye"
            className="flex-1"
          >
            Voir
          </Button>
        )}
        {canManage && onManageAccess && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onManageAccess(document)}
            icon="fa-shield-alt"
            title="Gérer les droits d'accès"
          />
        )}
        {canManage && !document.isArchived && onArchive && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onArchive(document)}
            icon="fa-archive"
            title="Archiver"
          />
        )}
        {canManage && document.isArchived && onRestore && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onRestore(document)}
            icon="fa-undo"
            title="Restaurer"
          />
        )}
        {canManage && onDelete && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDelete(document)}
            icon="fa-trash"
            title="Supprimer"
            className="text-error-600 hover:text-error-700"
          />
        )}
      </div>
    </div>
  );
}

