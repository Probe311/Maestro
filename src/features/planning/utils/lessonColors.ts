/**
 * Utilitaires pour obtenir les couleurs des cours selon leur instrument
 */

import { Instrument } from '../../../shared/types';

/**
 * Mappe les noms d'instruments à des couleurs Tailwind CSS
 * Chaque instrument a sa propre couleur pour faciliter l'identification visuelle
 */
const instrumentColors: Record<string, { bg: string; text: string; border: string }> = {
  // Violons - Bleu
  'violon': { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-300' },
  'alto': { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-300' },
  'violoncelle': { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-300' },
  'contrebasse': { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-300' },
  
  // Pianos - Violet
  'piano': { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-300' },
  'piano-jazz': { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-300' },
  
  // Bois - Vert
  'clarinette': { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-300' },
  'flute-traversiere': { bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-300' },
  'flute-a-bec': { bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-300' },
  'saxophone': { bg: 'bg-teal-100', text: 'text-teal-800', border: 'border-teal-300' },
  'hautbois': { bg: 'bg-cyan-100', text: 'text-cyan-800', border: 'border-cyan-300' },
  'cornemuse': { bg: 'bg-lime-100', text: 'text-lime-800', border: 'border-lime-300' },
  
  // Cuivres - Jaune/Orange
  'trompette': { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-300' },
  'trombone': { bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-300' },
  'cor': { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-300' },
  'cors': { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-300' },
  'tuba': { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300' },
  
  // Guitares - Rose
  'guitare-classique': { bg: 'bg-rose-100', text: 'text-rose-800', border: 'border-rose-300' },
  'guitare-electrique': { bg: 'bg-pink-100', text: 'text-pink-800', border: 'border-pink-300' },
  'guitare-basse': { bg: 'bg-fuchsia-100', text: 'text-fuchsia-800', border: 'border-fuchsia-300' },
  
  // Percussions - Indigo/Violet
  'percussions': { bg: 'bg-indigo-100', text: 'text-indigo-800', border: 'border-indigo-300' },
  'percussions-orchestre': { bg: 'bg-indigo-100', text: 'text-indigo-800', border: 'border-indigo-300' },
  'batterie': { bg: 'bg-violet-100', text: 'text-violet-800', border: 'border-violet-300' },
  
  // Voix - Rouge
  'chant-lyrique': { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300' },
  'chant-moderne': { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300' },
  
  // Claviers spéciaux - Violet
  'orgue': { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-300' },
  'clavecin': { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-300' },
  
  // Harpes - Ambre
  'harpe': { bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-300' },
  'harpe-celtique': { bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-300' },
  'celte-harp': { bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-300' },
  'grande-harpe': { bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-300' },
};

/**
 * Normalise le nom d'un instrument pour la correspondance
 */
function normalizeInstrumentName(name: string): string {
  if (!name) return '';
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Supprimer les accents
    .replace(/[^a-z0-9]/g, '-') // Remplacer les caractères spéciaux par des tirets
    .replace(/-+/g, '-') // Remplacer les tirets multiples par un seul
    .replace(/^-|-$/g, ''); // Supprimer les tirets en début/fin
}

/**
 * Obtient les couleurs pour un instrument donné
 * @param instrument - L'instrument ou son nom
 * @returns Les classes CSS pour la couleur de fond, texte et bordure
 */
export function getInstrumentColor(
  instrument: Instrument | { name: string } | string
): { bg: string; text: string; border: string } {
  const instrumentName = typeof instrument === 'string' 
    ? normalizeInstrumentName(instrument)
    : normalizeInstrumentName(instrument?.name || '');
  
  // Rechercher une correspondance exacte
  if (instrumentColors[instrumentName]) {
    return instrumentColors[instrumentName];
  }
  
  // Rechercher une correspondance partielle (ex: "violon" dans "violon-debutant")
  const matchingKey = Object.keys(instrumentColors).find(key => {
    const normalizedKey = normalizeInstrumentName(key);
    return instrumentName.includes(normalizedKey) || normalizedKey.includes(instrumentName);
  });
  
  if (matchingKey) {
    return instrumentColors[matchingKey];
  }
  
  // Couleur par défaut
  return { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-300' };
}

/**
 * Obtient les classes CSS complètes pour un cours selon son instrument
 */
export function getLessonColorClasses(instrument: Instrument | { name: string } | string): string {
  const colors = getInstrumentColor(instrument);
  return `${colors.bg} ${colors.text} ${colors.border}`;
}

