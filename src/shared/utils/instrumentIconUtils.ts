/**
 * Utilitaires pour gérer les icônes d'instruments
 */

// Liste des icônes FontAwesome Kit (custom) qui nécessitent la classe fa-kit
const faKitIcons = [
  'fa-bagpipes',
  'fa-celte-harp',
  'fa-cors',
  'fa-drumkit',
  'fa-harp',
  'fa-tuba',
];

/**
 * Détermine la classe CSS appropriée pour une icône d'instrument
 * @param iconName - Le nom de l'icône (ex: 'fa-violin', 'fa-bagpipes')
 * @returns La classe CSS à utiliser ('fa-kit' pour les icônes custom, 'fas' pour les autres)
 */
export function getInstrumentIconClass(iconName: string): string {
  return faKitIcons.includes(iconName) ? 'fa-kit' : 'fas';
}

/**
 * Retourne les classes CSS complètes pour afficher une icône d'instrument
 * @param iconName - Le nom de l'icône (ex: 'fa-violin', 'fa-bagpipes')
 * @param additionalClasses - Classes CSS supplémentaires à ajouter
 * @returns Les classes CSS complètes pour l'icône
 */
export function getInstrumentIconClasses(iconName: string, additionalClasses: string = ''): string {
  const baseClass = getInstrumentIconClass(iconName);
  return `${baseClass} ${iconName} ${additionalClasses}`.trim();
}

