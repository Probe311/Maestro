import { Instrument } from '../../../shared/types';
import { StorageService } from '../../../shared/services/storageService';

export class InstrumentService {
  private static readonly STORAGE_KEY = 'instruments';

  /**
   * Récupère tous les instruments
   */
  static getAll(): Instrument[] {
    return StorageService.get<Instrument[]>(this.STORAGE_KEY) || [];
  }

  /**
   * Récupère un instrument par ID
   */
  static getById(id: string): Instrument | null {
    const instruments = this.getAll();
    return instruments.find((i) => i.id === id) || null;
  }

  /**
   * Crée un nouvel instrument
   */
  static create(instrument: Omit<Instrument, 'id' | 'createdAt' | 'updatedAt'>): Instrument {
    const instruments = this.getAll();
    const newInstrument: Instrument = {
      ...instrument,
      id: Math.random().toString(36).substring(2, 15),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    instruments.push(newInstrument);
    StorageService.set(this.STORAGE_KEY, instruments);
    return newInstrument;
  }

  /**
   * Met à jour un instrument
   */
  static update(id: string, updates: Partial<Instrument>): Instrument | null {
    const instruments = this.getAll();
    const index = instruments.findIndex((i) => i.id === id);
    
    if (index === -1) return null;

    instruments[index] = {
      ...instruments[index],
      ...updates,
      id, // Garder l'ID original
      updatedAt: new Date(),
    };
    
    StorageService.set(this.STORAGE_KEY, instruments);
    return instruments[index];
  }

  /**
   * Supprime un instrument
   */
  static delete(id: string): boolean {
    const instruments = this.getAll();
    const filtered = instruments.filter((i) => i.id !== id);
    
    if (filtered.length === instruments.length) return false;
    
    StorageService.set(this.STORAGE_KEY, filtered);
    return true;
  }

  /**
   * Recherche des instruments
   */
  static search(query: string): Instrument[] {
    const instruments = this.getAll();
    const lowerQuery = query.toLowerCase();
    
    return instruments.filter(
      (instrument) =>
        instrument.name.toLowerCase().includes(lowerQuery) ||
        instrument.category.toLowerCase().includes(lowerQuery) ||
        instrument.description?.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Filtre par catégorie
   */
  static filterByCategory(category: string): Instrument[] {
    const instruments = this.getAll();
    return instruments.filter((i) => i.category === category);
  }

  /**
   * Filtre par disponibilité
   */
  static filterByAvailability(available: boolean): Instrument[] {
    const instruments = this.getAll();
    if (available) {
      return instruments.filter((i) => i.availableCount > 0);
    }
    return instruments.filter((i) => i.availableCount === 0);
  }
}

