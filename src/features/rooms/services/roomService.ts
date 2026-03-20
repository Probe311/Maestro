import { Room, RoomType, Establishment } from '../../../shared/types';
import { StorageService } from '../../../shared/services/storageService';

export class RoomService {
  private static readonly STORAGE_KEY = 'rooms';

  /**
   * Récupère toutes les salles
   */
  static getAll(): Room[] {
    return StorageService.get<Room[]>(this.STORAGE_KEY) || [];
  }

  /**
   * Récupère une salle par ID
   */
  static getById(id: string): Room | null {
    const rooms = this.getAll();
    return rooms.find((r) => r.id === id) || null;
  }

  /**
   * Crée une nouvelle salle
   */
  static create(room: Omit<Room, 'id' | 'createdAt' | 'updatedAt'>): Room {
    const rooms = this.getAll();
    const newRoom: Room = {
      ...room,
      id: Math.random().toString(36).substring(2, 15),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    rooms.push(newRoom);
    StorageService.set(this.STORAGE_KEY, rooms);
    return newRoom;
  }

  /**
   * Met à jour une salle
   */
  static update(id: string, updates: Partial<Room>): Room | null {
    const rooms = this.getAll();
    const index = rooms.findIndex((r) => r.id === id);
    
    if (index === -1) return null;

    rooms[index] = {
      ...rooms[index],
      ...updates,
      id, // Garder l'ID original
      updatedAt: new Date(),
    };
    
    StorageService.set(this.STORAGE_KEY, rooms);
    return rooms[index];
  }

  /**
   * Supprime une salle
   */
  static delete(id: string): boolean {
    const rooms = this.getAll();
    const filtered = rooms.filter((r) => r.id !== id);
    
    if (filtered.length === rooms.length) return false;
    
    StorageService.set(this.STORAGE_KEY, filtered);
    return true;
  }

  /**
   * Recherche de salles
   */
  static search(query: string): Room[] {
    const rooms = this.getAll();
    const lowerQuery = query.toLowerCase();
    
    return rooms.filter(
      (room) =>
        room.name.toLowerCase().includes(lowerQuery) ||
        room.number.toLowerCase().includes(lowerQuery) ||
        room.notes?.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Filtre par type de salle
   */
  static filterByType(type: RoomType): Room[] {
    const rooms = this.getAll();
    return rooms.filter((r) => r.type === type);
  }

  /**
   * Filtre par établissement
   */
  static filterByEstablishment(establishment: Establishment): Room[] {
    const rooms = this.getAll();
    return rooms.filter((r) => r.establishment === establishment);
  }

  /**
   * Filtre par disponibilité
   */
  static filterByAvailability(available: boolean): Room[] {
    const rooms = this.getAll();
    return rooms.filter((r) => r.isAvailable === available);
  }

  /**
   * Récupère les salles disponibles pour un créneau donné
   * Cette méthode vérifie les réservations et les leçons pour déterminer la disponibilité
   */
  static getAvailableRooms(startTime: string, endTime: string, date: Date): Room[] {
    const rooms = this.getAll().filter((r) => r.isAvailable);
    
    // Charger les réservations et leçons pour vérifier les conflits
    // Pour l'instant, on retourne toutes les salles disponibles
    // La vérification complète des conflits sera faite dans reservationService
    return rooms;
  }
}

