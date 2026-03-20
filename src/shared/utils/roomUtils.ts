import { Establishment, RoomType } from '../types/room';

/**
 * Formate le nom d'un établissement de manière lisible
 */
export function formatEstablishment(establishment: Establishment): string {
  const names: Record<Establishment, string> = {
    [Establishment.CHATEAU_MANDAVIT]: 'Château Mandavit',
    [Establishment.LE_CASTEL]: 'Le Castel',
    [Establishment.ANCIENNE_BIBLIOTHEQUE]: 'Ancienne bibliothèque',
  };
  return names[establishment] || establishment;
}

/**
 * Obtient l'abréviation d'un établissement
 */
export function getEstablishmentAbbreviation(establishment: Establishment): string {
  const abbreviations: Record<Establishment, string> = {
    [Establishment.CHATEAU_MANDAVIT]: 'CM',
    [Establishment.LE_CASTEL]: 'LC',
    [Establishment.ANCIENNE_BIBLIOTHEQUE]: 'AB',
  };
  return abbreviations[establishment] || establishment;
}

/**
 * Formate le type de salle de manière lisible
 */
export function formatRoomType(type: RoomType): string {
  const labels: Record<RoomType, string> = {
    [RoomType.CLASSROOM]: 'Salle de cours',
    [RoomType.REHEARSAL]: 'Salle de répétition',
    [RoomType.CONCERT]: 'Salle de concert',
    [RoomType.PRACTICE]: 'Salle de pratique',
    [RoomType.STORAGE]: 'Stockage',
  };
  return labels[type] || type;
}

/**
 * Retourne l'icône Font Awesome selon le type de salle
 */
export function getRoomIcon(type: RoomType): string {
  const icons: Record<RoomType, string> = {
    [RoomType.CLASSROOM]: 'fa-door-open',
    [RoomType.REHEARSAL]: 'fa-users',
    [RoomType.CONCERT]: 'fa-music',
    [RoomType.PRACTICE]: 'fa-guitar',
    [RoomType.STORAGE]: 'fa-box',
  };
  return icons[type] || 'fa-door-open';
}

/**
 * Formate la capacité d'une salle
 */
export function getRoomCapacityLabel(capacity: number): string {
  if (capacity === 1) {
    return '1 personne';
  }
  return `${capacity} personnes`;
}

/**
 * Formate la liste d'équipements
 */
export function formatEquipment(equipment: string[]): string {
  if (!equipment || equipment.length === 0) {
    return 'Aucun équipement';
  }
  return equipment.join(', ');
}

