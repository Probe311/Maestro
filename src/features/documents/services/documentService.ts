import { Document, DocumentType, DocumentCategory, DocumentPermission, UserRole } from '../../../shared/types';
import { StorageService } from '../../../shared/services/storageService';

export class DocumentService {
  private static readonly STORAGE_KEY = 'documents';

  /**
   * Récupère tous les documents
   */
  static getAll(): Document[] {
    return StorageService.get<Document[]>(this.STORAGE_KEY) || [];
  }

  /**
   * Récupère un document par ID
   */
  static getById(id: string): Document | null {
    const documents = this.getAll();
    return documents.find((d) => d.id === id) || null;
  }

  /**
   * Crée un nouveau document
   */
  static create(document: Omit<Document, 'id' | 'createdAt' | 'updatedAt' | 'uploadedAt'>): Document {
    const documents = this.getAll();
    const newDocument: Document = {
      ...document,
      id: Math.random().toString(36).substring(2, 15),
      createdAt: new Date(),
      updatedAt: new Date(),
      uploadedAt: new Date(),
      isArchived: false,
      accessRights: document.accessRights || [],
    };
    documents.push(newDocument);
    StorageService.set(this.STORAGE_KEY, documents);
    return newDocument;
  }

  /**
   * Met à jour un document
   */
  static update(id: string, updates: Partial<Document>): Document | null {
    const documents = this.getAll();
    const index = documents.findIndex((d) => d.id === id);
    
    if (index === -1) return null;

    documents[index] = {
      ...documents[index],
      ...updates,
      id, // Garder l'ID original
      updatedAt: new Date(),
    };
    
    StorageService.set(this.STORAGE_KEY, documents);
    return documents[index];
  }

  /**
   * Supprime un document
   */
  static delete(id: string): boolean {
    const documents = this.getAll();
    const filtered = documents.filter((d) => d.id !== id);
    
    if (filtered.length === documents.length) return false;
    
    StorageService.set(this.STORAGE_KEY, filtered);
    return true;
  }

  /**
   * Archive un document
   */
  static archive(id: string): boolean {
    const document = this.getById(id);
    if (!document) return false;
    
    return this.update(id, {
      isArchived: true,
      archivedAt: new Date(),
    }) !== null;
  }

  /**
   * Restaure un document archivé
   */
  static restore(id: string): boolean {
    const document = this.getById(id);
    if (!document) return false;
    
    return this.update(id, {
      isArchived: false,
      archivedAt: undefined,
    }) !== null;
  }

  /**
   * Recherche des documents
   */
  static search(query: string): Document[] {
    const documents = this.getAll();
    const lowerQuery = query.toLowerCase();
    
    return documents.filter(
      (document) =>
        document.title.toLowerCase().includes(lowerQuery) ||
        document.description?.toLowerCase().includes(lowerQuery) ||
        document.tags && document.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))
    );
  }

  /**
   * Filtre par type
   */
  static filterByType(type: DocumentType): Document[] {
    const documents = this.getAll();
    return documents.filter((d) => d.type === type);
  }

  /**
   * Filtre par catégorie
   */
  static filterByCategory(category: DocumentCategory): Document[] {
    const documents = this.getAll();
    return documents.filter((d) => d.category === category);
  }

  /**
   * Filtre les documents archivés
   */
  static filterArchived(archived: boolean): Document[] {
    const documents = this.getAll();
    return documents.filter((d) => d.isArchived === archived);
  }

  /**
   * Vérifie si un utilisateur a accès à un document
   */
  static hasAccess(documentId: string, userId: string, userRole: UserRole): boolean {
    const document = this.getById(documentId);
    if (!document) return false;

    // Vérifier les droits d'accès
    return document.accessRights && document.accessRights.some(
      (access) =>
        (access.userId === userId) ||
        (access.role === userRole && access.permission !== undefined)
    );
  }
}

