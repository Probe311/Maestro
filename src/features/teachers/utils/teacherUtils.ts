import { Teacher } from '../../../shared/types';
import { InstrumentService } from '../../instruments/services/instrumentService';

/**
 * Obtient l'icône appropriée pour un professeur selon son rôle et ses responsabilités
 * - Direction : fa-user-tie (icône de directeur)
 * - Administration : fa-desktop (icône d'administration)
 * - Professeurs d'instruments : icône du premier instrument
 * - Formation musicale : fa-music (icône de formation musicale)
 * - Autres : fa-desktop (fallback)
 */
export function getTeacherIcon(teacher: Teacher): string {
  // Vérifier si c'est un directeur
  const isDirector = teacher.responsibilities?.some(
    (resp) => resp.title.toLowerCase().includes('directeur')
  );
  if (isDirector) {
    return 'fa-user-tie'; // Icône pour directeur
  }

  // Vérifier si c'est un administrateur (responsabilités administratives sans instruments)
  const hasAdminResponsibilities = teacher.responsibilities && teacher.responsibilities.length > 0;
  const hasNoInstruments = !teacher.instruments || teacher.instruments.length === 0;
  
  if (hasAdminResponsibilities && hasNoInstruments) {
    return 'fa-desktop'; // Icône pour administration
  }

  // Si le professeur a des instruments, retourner l'icône du premier instrument
  if (teacher.instruments && teacher.instruments.length > 0) {
    const firstInstrumentId = teacher.instruments[0];
    const firstInstrument = InstrumentService.getById(firstInstrumentId);
    
    if (firstInstrument) {
      return firstInstrument.icon;
    }
  }

  // Pour la formation musicale (pas d'instruments, pas de responsabilités spécifiques)
  if (hasNoInstruments && !hasAdminResponsibilities) {
    return 'fa-music'; // Icône pour formation musicale
  }

  // Fallback
  return 'fa-desktop';
}

/**
 * Récupère tous les instruments d'un professeur
 */
export function getTeacherInstruments(teacher: Teacher) {
  if (!teacher.instruments || !Array.isArray(teacher.instruments)) {
    return [];
  }

  const allInstruments = InstrumentService.getAll();
  const instrumentsMap: Record<string, typeof allInstruments[0]> = {};
  allInstruments.forEach(instrument => {
    instrumentsMap[instrument.id] = instrument;
  });

  return teacher.instruments
    .map(id => instrumentsMap[id])
    .filter((instrument): instrument is typeof allInstruments[0] => instrument !== undefined);
}

