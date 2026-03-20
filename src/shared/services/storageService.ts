/**
 * Service de gestion du localStorage
 * Permet de persister les données mockées dans le navigateur
 */

const STORAGE_PREFIX = 'maestro_';

export class StorageService {
  /**
   * Récupère une valeur du localStorage
   */
  static get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
      if (!item) return null;
      return JSON.parse(item) as T;
    } catch (error) {
      console.error(`Error reading from localStorage key "${key}":`, error);
      return null;
    }
  }

  /**
   * Sauvegarde une valeur dans le localStorage
   */
  static set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
    } catch (error) {
      console.error(`Error writing to localStorage key "${key}":`, error);
    }
  }

  /**
   * Supprime une clé du localStorage
   */
  static remove(key: string): void {
    try {
      localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
    } catch (error) {
      console.error(`Error removing from localStorage key "${key}":`, error);
    }
  }

  /**
   * Vide tout le localStorage de l'application
   */
  static clear(): void {
    try {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith(STORAGE_PREFIX)) {
          localStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  }

  /**
   * Initialise les données si elles n'existent pas
   */
  static init<T>(key: string, initialData: T): T {
    const existing = this.get<T>(key);
    if (existing) {
      return existing;
    }
    this.set(key, initialData);
    return initialData;
  }
}

