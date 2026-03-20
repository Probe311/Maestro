import { Reservation, ReservationStatus } from '../../../shared/types';
import { StorageService } from '../../../shared/services/storageService';
import { LessonService } from '../../planning/services/lessonService';
import { isSameDay, parse, format } from 'date-fns';

export class ReservationService {
  private static readonly STORAGE_KEY = 'reservations';

  /**
   * Convertit une heure (HH:mm) en Date pour une date donnée
   */
  private static parseTime(date: Date, time: string): Date {
    const [hours, minutes] = time.split(':').map(Number);
    const result = new Date(date);
    result.setHours(hours, minutes, 0, 0);
    return result;
  }

  /**
   * Vérifie si deux créneaux horaires se chevauchent
   */
  private static isTimeOverlapping(
    start1: Date,
    end1: Date,
    start2: Date,
    end2: Date
  ): boolean {
    return start1 < end2 && start2 < end1;
  }

  /**
   * Récupère toutes les réservations
   */
  static getAll(): Reservation[] {
    const reservations = StorageService.get<Reservation[]>(this.STORAGE_KEY) || [];
    return reservations.map((r) => ({
      ...r,
      date: r.date instanceof Date ? r.date : new Date(r.date),
      createdAt: r.createdAt instanceof Date ? r.createdAt : new Date(r.createdAt),
      updatedAt: r.updatedAt instanceof Date ? r.updatedAt : new Date(r.updatedAt),
    }));
  }

  /**
   * Récupère une réservation par ID
   */
  static getById(id: string): Reservation | null {
    const reservations = this.getAll();
    return reservations.find((r) => r.id === id) || null;
  }

  /**
   * Récupère les réservations d'une salle
   */
  static getByRoomId(roomId: string): Reservation[] {
    const reservations = this.getAll();
    return reservations.filter((r) => r.roomId === roomId);
  }

  /**
   * Récupère les réservations d'une salle pour une date donnée
   */
  static getRoomReservationsByDate(roomId: string, date: Date): Reservation[] {
    const reservations = this.getByRoomId(roomId);
    return reservations.filter((r) => isSameDay(new Date(r.date), date));
  }

  /**
   * Vérifie si une salle est disponible pour un créneau donné
   */
  static checkAvailability(
    roomId: string,
    startTime: string,
    endTime: string,
    date: Date,
    excludeReservationId?: string
  ): boolean {
    // Vérifier les réservations
    const reservations = this.getRoomReservationsByDate(roomId, date);
    const conflictingReservations = reservations.filter(
      (r) => r.id !== excludeReservationId && r.status !== ReservationStatus.CANCELLED
    );

    const requestStart = this.parseTime(date, startTime);
    const requestEnd = this.parseTime(date, endTime);

    for (const reservation of conflictingReservations) {
      const resStart = this.parseTime(new Date(reservation.date), reservation.startTime);
      const resEnd = this.parseTime(new Date(reservation.date), reservation.endTime);

      if (this.isTimeOverlapping(requestStart, requestEnd, resStart, resEnd)) {
        return false;
      }
    }

    // Vérifier les leçons
    const lessons = LessonService.getAll();
    const conflictingLessons = lessons.filter(
      (l) => l.roomId === roomId && isSameDay(new Date(l.date), date)
    );

    for (const lesson of conflictingLessons) {
      const lessonStart = this.parseTime(new Date(lesson.date), lesson.startTime);
      const lessonEnd = this.parseTime(new Date(lesson.date), lesson.endTime);

      if (this.isTimeOverlapping(requestStart, requestEnd, lessonStart, lessonEnd)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Détecte les conflits pour un créneau donné
   */
  static getConflicts(
    roomId: string,
    startTime: string,
    endTime: string,
    date: Date,
    excludeReservationId?: string
  ): Reservation[] {
    const reservations = this.getRoomReservationsByDate(roomId, date);
    const requestStart = this.parseTime(date, startTime);
    const requestEnd = this.parseTime(date, endTime);

    return reservations.filter((r) => {
      if (r.id === excludeReservationId || r.status === ReservationStatus.CANCELLED) {
        return false;
      }

      const resStart = this.parseTime(new Date(r.date), r.startTime);
      const resEnd = this.parseTime(new Date(r.date), r.endTime);

      return this.isTimeOverlapping(requestStart, requestEnd, resStart, resEnd);
    });
  }

  /**
   * Crée une nouvelle réservation
   */
  static create(reservation: Omit<Reservation, 'id' | 'createdAt' | 'updatedAt'>): Reservation {
    const reservations = StorageService.get<Reservation[]>(this.STORAGE_KEY) || [];
    const newReservation: Reservation = {
      ...reservation,
      id: Math.random().toString(36).substring(2, 15),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    reservations.push(newReservation);
    StorageService.set(this.STORAGE_KEY, reservations);
    return newReservation;
  }

  /**
   * Met à jour une réservation
   */
  static update(id: string, updates: Partial<Reservation>): Reservation | null {
    const reservations = StorageService.get<Reservation[]>(this.STORAGE_KEY) || [];
    const index = reservations.findIndex((r) => r.id === id);
    
    if (index === -1) return null;

    reservations[index] = {
      ...reservations[index],
      ...updates,
      id, // Garder l'ID original
      updatedAt: new Date(),
    };
    
    StorageService.set(this.STORAGE_KEY, reservations);
    return reservations[index];
  }

  /**
   * Supprime une réservation
   */
  static delete(id: string): boolean {
    const reservations = StorageService.get<Reservation[]>(this.STORAGE_KEY) || [];
    const filtered = reservations.filter((r) => r.id !== id);
    
    if (filtered.length === reservations.length) return false;
    
    StorageService.set(this.STORAGE_KEY, filtered);
    return true;
  }
}

