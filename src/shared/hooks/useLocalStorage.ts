import { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';

/**
 * Hook pour gérer le localStorage avec synchronisation React
 */
export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] {
  // État initial : lire depuis localStorage ou utiliser la valeur initiale
  const [storedValue, setStoredValue] = useState<T>(() => {
    const item = StorageService.get<T>(key);
    return item !== null ? item : initialValue;
  });

  // Fonction pour mettre à jour la valeur
  const setValue = (value: T) => {
    try {
      setStoredValue(value);
      StorageService.set(key, value);
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  };

  // Écouter les changements dans d'autres onglets
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === `maestro_${key}` && e.newValue) {
        try {
          setStoredValue(JSON.parse(e.newValue));
        } catch (error) {
          console.error(`Error parsing localStorage value for key "${key}":`, error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key]);

  return [storedValue, setValue];
}

