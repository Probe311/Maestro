import { Announcement } from '../../../shared/types';
import { StorageService } from '../../../shared/services/storageService';

export class AnnouncementService {
  private static readonly STORAGE_KEY = 'announcements';

  /**
   * Récupère toutes les annonces
   */
  static getAll(): Announcement[] {
    const announcements = StorageService.get<Announcement[]>(this.STORAGE_KEY) || [];
    return announcements.map(a => ({
      ...a,
      startDate: a.startDate instanceof Date ? a.startDate : new Date(a.startDate),
      endDate: a.endDate ? (a.endDate instanceof Date ? a.endDate : new Date(a.endDate)) : undefined,
      createdAt: a.createdAt instanceof Date ? a.createdAt : new Date(a.createdAt),
      updatedAt: a.updatedAt instanceof Date ? a.updatedAt : new Date(a.updatedAt),
    }));
  }

  /**
   * Récupère une annonce par ID
   */
  static getById(id: string): Announcement | null {
    const announcements = this.getAll();
    return announcements.find((a) => a.id === id) || null;
  }

  /**
   * Récupère les annonces actives
   */
  static getActive(): Announcement[] {
    const now = new Date();
    return this.getAll().filter(a => {
      if (!a.isActive) return false;
      if (a.startDate > now) return false;
      if (a.endDate && a.endDate < now) return false;
      return true;
    });
  }

  /**
   * Récupère les annonces par audience
   */
  static getByAudience(audience: 'all' | 'students' | 'parents' | 'teachers'): Announcement[] {
    return this.getActive().filter(a => a.targetAudience === audience || a.targetAudience === 'all');
  }

  /**
   * Crée une nouvelle annonce
   */
  static create(announcementData: Omit<Announcement, 'id' | 'createdAt' | 'updatedAt'>): Announcement {
    const announcements = this.getAll();

    const newAnnouncement: Announcement = {
      ...announcementData,
      id: Math.random().toString(36).substring(2, 15),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    announcements.push(newAnnouncement);
    StorageService.set(this.STORAGE_KEY, announcements);
    return newAnnouncement;
  }

  /**
   * Met à jour une annonce
   */
  static update(id: string, updates: Partial<Announcement>): Announcement | null {
    const announcements = this.getAll();
    const index = announcements.findIndex((a) => a.id === id);
    
    if (index === -1) return null;

    const updatedAnnouncement: Announcement = {
      ...announcements[index],
      ...updates,
      id,
      updatedAt: new Date(),
    };

    announcements[index] = updatedAnnouncement;
    StorageService.set(this.STORAGE_KEY, announcements);
    return updatedAnnouncement;
  }

  /**
   * Supprime une annonce
   */
  static delete(id: string): boolean {
    const announcements = this.getAll();
    const filtered = announcements.filter((a) => a.id !== id);
    
    if (filtered.length === announcements.length) return false;
    
    StorageService.set(this.STORAGE_KEY, filtered);
    return true;
  }

  /**
   * Recherche des annonces
   */
  static search(query: string): Announcement[] {
    const announcements = this.getAll();
    const lowerQuery = query.toLowerCase();
    
    return announcements.filter((a) =>
      a.title.toLowerCase().includes(lowerQuery) ||
      a.content.toLowerCase().includes(lowerQuery)
    );
  }
}

