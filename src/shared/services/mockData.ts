/**
 * Données mockées initiales pour l'application
 */

import { User } from '../types';
import { Student } from '../types';
import { Teacher, ContractType } from '../types';
import { Instrument, InstrumentCategory, DifficultyLevel } from '../types';
import { Room, RoomType, Establishment } from '../types';
import { Course, CourseType, RecurrenceType } from '../types';
import { Lesson, LessonType } from '../types';
import { UserRole } from '../constants/roles';
import { StudentStatus, Level, CourseStatus, LessonStatus } from '../constants/status';
import { StorageService } from './storageService';
import { loadSampleData } from '../data/loadSampleData';

// Génération d'IDs uniques
const generateId = () => Math.random().toString(36).substring(2, 15);

/**
 * Supprime les références circulaires des teachers avant le stockage
 */
function sanitizeTeachersForStorage(teachers: Teacher[]): Teacher[] {
  return teachers.map(teacher => {
    const { courses, ...teacherWithoutCourses } = teacher;
    return teacherWithoutCourses;
  });
}

/**
 * Supprime les références circulaires des students avant le stockage
 */
function sanitizeStudentsForStorage(students: Student[]): Student[] {
  return students.map(student => {
    const { courses, ...studentWithoutCourses } = student;
    return studentWithoutCourses;
  });
}

/**
 * Supprime les références circulaires des courses avant le stockage
 */
function sanitizeCoursesForStorage(courses: Course[]): Course[] {
  return courses.map(course => {
    const { teacher, students, lessons, ...courseWithoutRefs } = course;
    return {
      ...courseWithoutRefs,
      // Garder seulement les IDs pour éviter les références circulaires
      teacherId: course.teacherId,
      instrumentId: course.instrumentId,
      roomId: course.roomId,
    };
  });
}

/**
 * Supprime les références circulaires des lessons avant le stockage
 */
function sanitizeLessonsForStorage(lessons: Lesson[]): Lesson[] {
  return lessons.map(lesson => {
    const { course, teacher, room, students, ...lessonWithoutRefs } = lesson;
    return {
      ...lessonWithoutRefs,
      // Garder seulement les IDs pour éviter les références circulaires
      courseId: lesson.courseId,
      teacherId: lesson.teacherId,
      roomId: lesson.roomId,
    };
  });
}

// Dates
const now = new Date();
const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());

// Utilisateurs/Admin
export const mockUsers: User[] = [
  {
    id: generateId(),
    email: 'admin@conservatoire.fr',
    password: 'admin123', // En production, doit être hashé
    firstName: 'Admin',
    lastName: 'Système',
    role: UserRole.ADMIN,
    isActive: true,
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: generateId(),
    email: 'secretary@conservatoire.fr',
    password: 'secretary123',
    firstName: 'Marie',
    lastName: 'Dupont',
    role: UserRole.SECRETARY,
    isActive: true,
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: generateId(),
    email: 'director@conservatoire.fr',
    password: 'director123',
    firstName: 'Frédéric',
    lastName: 'Fauré',
    role: UserRole.DIRECTOR,
    isActive: true,
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: generateId(),
    email: 'teacher@conservatoire.fr',
    password: 'teacher123',
    firstName: 'Camille',
    lastName: 'Leycuras',
    role: UserRole.TEACHER,
    isActive: true,
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: generateId(),
    email: 'student@example.com',
    password: 'student123',
    firstName: 'Marie',
    lastName: 'Dupont',
    role: UserRole.STUDENT,
    isActive: true,
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: generateId(),
    email: 'parent@example.com',
    password: 'parent123',
    firstName: 'Jean',
    lastName: 'Dupont',
    role: UserRole.PARENT,
    isActive: true,
    createdAt: oneYearAgo,
    updatedAt: now,
  },
];

// Instruments - Liste complète par département
export const mockInstruments: Instrument[] = [
  // Département cordes
  {
    id: 'inst-violon',
    name: 'Violon',
    category: InstrumentCategory.STRINGS,
    subcategory: 'Cordes frottées',
    icon: 'fa-violin',
    description: 'Violon',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRange: { min: 6, max: 99 },
    availableCount: 8,
    totalCount: 10,
    location: 'Stockage Cordes A',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-alto',
    name: 'Alto',
    category: InstrumentCategory.STRINGS,
    subcategory: 'Cordes frottées',
    icon: 'fa-violin',
    description: 'Alto',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRange: { min: 8, max: 99 },
    availableCount: 5,
    totalCount: 6,
    location: 'Stockage Cordes A',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-violoncelle',
    name: 'Violoncelle',
    category: InstrumentCategory.STRINGS,
    subcategory: 'Cordes frottées',
    icon: 'fa-violin',
    description: 'Violoncelle',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRange: { min: 7, max: 99 },
    availableCount: 4,
    totalCount: 5,
    location: 'Stockage Cordes B',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-contrebasse',
    name: 'Contrebasse',
    category: InstrumentCategory.STRINGS,
    subcategory: 'Cordes frottées',
    icon: 'fa-violin',
    description: 'Contrebasse',
    difficulty: DifficultyLevel.INTERMEDIATE,
    typicalAgeRange: { min: 10, max: 99 },
    availableCount: 2,
    totalCount: 3,
    location: 'Stockage Cordes B',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  // Département bois
  {
    id: 'inst-hautbois',
    name: 'Hautbois',
    category: InstrumentCategory.WOODWIND,
    icon: 'fa-clarinet',
    description: 'Hautbois',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRange: { min: 8, max: 99 },
    availableCount: 3,
    totalCount: 4,
    location: 'Stockage Bois A',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-flute-traversiere',
    name: 'Flûte traversière',
    category: InstrumentCategory.WOODWIND,
    icon: 'fa-flute',
    description: 'Flûte traversière',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRange: { min: 7, max: 99 },
    availableCount: 6,
    totalCount: 8,
    location: 'Stockage Bois A',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-clarinette',
    name: 'Clarinette',
    category: InstrumentCategory.WOODWIND,
    icon: 'fa-clarinet',
    description: 'Clarinette',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRange: { min: 8, max: 99 },
    availableCount: 5,
    totalCount: 7,
    location: 'Stockage Bois B',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-saxophone',
    name: 'Saxophone',
    category: InstrumentCategory.WOODWIND,
    icon: 'fa-saxophone',
    description: 'Saxophone',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRange: { min: 9, max: 99 },
    availableCount: 4,
    totalCount: 6,
    location: 'Stockage Bois B',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  // Département voix
  {
    id: 'inst-chant-lyrique',
    name: 'Chant lyrique',
    category: InstrumentCategory.MODERN,
    subcategory: 'Voix',
    icon: 'fa-microphone-stand',
    description: 'Chant lyrique',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRange: { min: 12, max: 99 },
    availableCount: 0,
    totalCount: 0,
    location: 'Salles de cours',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  // Département cuivres
  {
    id: 'inst-trompette',
    name: 'Trompette',
    category: InstrumentCategory.BRASS,
    icon: 'fa-trumpet',
    description: 'Trompette',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRange: { min: 8, max: 99 },
    availableCount: 4,
    totalCount: 6,
    location: 'Stockage Cuivres A',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-cor',
    name: 'Cor',
    category: InstrumentCategory.BRASS,
    icon: 'fa-cors',
    description: 'Cor d\'harmonie',
    difficulty: DifficultyLevel.INTERMEDIATE,
    typicalAgeRange: { min: 9, max: 99 },
    availableCount: 2,
    totalCount: 3,
    location: 'Stockage Cuivres A',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-trombone',
    name: 'Trombone',
    category: InstrumentCategory.BRASS,
    icon: 'fa-trombone',
    description: 'Trombone',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRange: { min: 9, max: 99 },
    availableCount: 3,
    totalCount: 4,
    location: 'Stockage Cuivres B',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-tuba',
    name: 'Tuba',
    category: InstrumentCategory.BRASS,
    icon: 'fa-tuba',
    description: 'Tuba',
    difficulty: DifficultyLevel.INTERMEDIATE,
    typicalAgeRange: { min: 10, max: 99 },
    availableCount: 2,
    totalCount: 3,
    location: 'Stockage Cuivres B',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  // Département musique ancienne
  {
    id: 'inst-clavecin',
    name: 'Clavecin',
    category: InstrumentCategory.KEYBOARD,
    subcategory: 'Musique ancienne',
    icon: 'fa-piano',
    description: 'Clavecin',
    difficulty: DifficultyLevel.INTERMEDIATE,
    typicalAgeRange: { min: 10, max: 99 },
    availableCount: 1,
    totalCount: 1,
    location: 'Salle Musique Ancienne',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-flute-a-bec',
    name: 'Flûte à bec',
    category: InstrumentCategory.WOODWIND,
    subcategory: 'Musique ancienne',
    icon: 'fa-flute',
    description: 'Flûte à bec',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRange: { min: 6, max: 99 },
    availableCount: 8,
    totalCount: 12,
    location: 'Stockage Musique Ancienne',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  // Département musique traditionnelle
  {
    id: 'inst-cornemuse',
    name: 'Cornemuse',
    category: InstrumentCategory.WOODWIND,
    subcategory: 'Musique traditionnelle',
    icon: 'fa-bagpipes',
    description: 'Cornemuse',
    difficulty: DifficultyLevel.INTERMEDIATE,
    typicalAgeRange: { min: 10, max: 99 },
    availableCount: 2,
    totalCount: 3,
    location: 'Stockage Musique Traditionnelle',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-harpe-celtique',
    name: 'Harpe celtique',
    category: InstrumentCategory.STRINGS,
    subcategory: 'Musique traditionnelle',
    icon: 'fa-celte-harp',
    description: 'Harpe celtique',
    difficulty: DifficultyLevel.INTERMEDIATE,
    typicalAgeRange: { min: 8, max: 99 },
    availableCount: 2,
    totalCount: 3,
    location: 'Stockage Musique Traditionnelle',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  // Département polyphonique
  {
    id: 'inst-piano',
    name: 'Piano',
    category: InstrumentCategory.KEYBOARD,
    icon: 'fa-piano',
    description: 'Piano',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRange: { min: 5, max: 99 },
    availableCount: 5,
    totalCount: 5,
    location: 'Salles Piano',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-piano-jazz',
    name: 'Piano-jazz',
    category: InstrumentCategory.KEYBOARD,
    subcategory: 'Jazz',
    icon: 'fa-piano',
    description: 'Piano-jazz',
    difficulty: DifficultyLevel.INTERMEDIATE,
    typicalAgeRange: { min: 10, max: 99 },
    availableCount: 2,
    totalCount: 2,
    location: 'Salles Piano Jazz',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-guitare-classique',
    name: 'Guitare classique',
    category: InstrumentCategory.STRINGS,
    subcategory: 'Cordes pincées',
    icon: 'fa-guitar',
    description: 'Guitare classique',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRange: { min: 8, max: 99 },
    availableCount: 12,
    totalCount: 15,
    location: 'Stockage Cordes C',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-percussions-orchestre',
    name: 'Percussions d\'orchestre',
    category: InstrumentCategory.PERCUSSION,
    icon: 'fa-drumkit',
    description: 'Percussions d\'orchestre',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRange: { min: 7, max: 99 },
    availableCount: 8,
    totalCount: 10,
    location: 'Stockage Percussions',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-harpe',
    name: 'Harpe',
    category: InstrumentCategory.STRINGS,
    subcategory: 'Cordes pincées',
    icon: 'fa-harp',
    description: 'Harpe',
    difficulty: DifficultyLevel.INTERMEDIATE,
    typicalAgeRange: { min: 8, max: 99 },
    availableCount: 1,
    totalCount: 1,
    location: 'Salle Harpe',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-grande-harpe',
    name: 'Grande harpe',
    category: InstrumentCategory.STRINGS,
    subcategory: 'Cordes pincées',
    icon: 'fa-harp',
    description: 'Grande harpe',
    difficulty: DifficultyLevel.ADVANCED,
    typicalAgeRange: { min: 12, max: 99 },
    availableCount: 1,
    totalCount: 1,
    location: 'Salle Grande Harpe',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-orgue',
    name: 'Orgue',
    category: InstrumentCategory.KEYBOARD,
    icon: 'fa-piano',
    description: 'Orgue',
    difficulty: DifficultyLevel.ADVANCED,
    typicalAgeRange: { min: 12, max: 99 },
    availableCount: 1,
    totalCount: 1,
    location: 'Salle Orgue',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  // Département Musiques Actuelles
  {
    id: 'inst-batterie',
    name: 'Batterie',
    category: InstrumentCategory.PERCUSSION,
    subcategory: 'Musiques actuelles',
    icon: 'fa-drumkit',
    description: 'Batterie',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRange: { min: 8, max: 99 },
    availableCount: 3,
    totalCount: 4,
    location: 'Stockage Musiques Actuelles',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-guitare-electrique',
    name: 'Guitare électrique',
    category: InstrumentCategory.MODERN,
    icon: 'fa-guitar-electric',
    description: 'Guitare électrique',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRange: { min: 10, max: 99 },
    availableCount: 4,
    totalCount: 6,
    location: 'Stockage Musiques Actuelles',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-guitare-basse',
    name: 'Guitare basse',
    category: InstrumentCategory.MODERN,
    icon: 'fa-guitar-electric',
    description: 'Guitare basse',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRange: { min: 10, max: 99 },
    availableCount: 3,
    totalCount: 4,
    location: 'Stockage Musiques Actuelles',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
  {
    id: 'inst-chant-moderne',
    name: 'Chant moderne',
    category: InstrumentCategory.MODERN,
    subcategory: 'Voix',
    icon: 'fa-microphone-stand',
    description: 'Chant moderne',
    difficulty: DifficultyLevel.BEGINNER,
    typicalAgeRange: { min: 12, max: 99 },
    availableCount: 0,
    totalCount: 0,
    location: 'Salles de cours',
    createdAt: oneYearAgo,
    updatedAt: now,
  },
];

// Helper pour créer une salle
const createRoom = (
  number: string,
  establishment: Establishment,
  type: RoomType = RoomType.CLASSROOM,
  capacity: number = 10,
  equipment: string[] = ['Piano', 'Tableau'],
  name?: string
): Room => {
  // Normaliser le numéro pour l'ID (enlever accents, mettre en minuscule)
  const normalizedNumber = number
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '-');
  
  return {
    id: `room-${establishment}-${normalizedNumber}`,
    name: name || `Salle ${number}`,
    number,
    establishment,
    capacity,
    type,
    equipment,
    isAvailable: true,
    createdAt: oneYearAgo,
    updatedAt: now,
  };
};

// Salles - Château Mandavit (salles 1 à 15)
const chateauMandavitRooms: Room[] = Array.from({ length: 15 }, (_, i) => {
  const roomNumber = (i + 1).toString();
  return createRoom(
    roomNumber,
    Establishment.CHATEAU_MANDAVIT,
    RoomType.CLASSROOM,
    10,
    ['Piano', 'Tableau'],
    `Salle ${roomNumber} - Château Mandavit`
  );
});

// Salles - Le Castel (salles A à G)
const leCastelRooms: Room[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((letter) =>
  createRoom(
    letter,
    Establishment.LE_CASTEL,
    RoomType.CLASSROOM,
    10,
    ['Piano', 'Tableau'],
    `Salle ${letter} - Le Castel`
  )
);

// Salles - Ancienne bibliothèque
const ancienneBibliothequeRooms: Room[] = [
  createRoom('1', Establishment.ANCIENNE_BIBLIOTHEQUE, RoomType.CLASSROOM, 10, ['Piano', 'Tableau'], 'Salle 1 - Ancienne bibliothèque'),
  createRoom('2', Establishment.ANCIENNE_BIBLIOTHEQUE, RoomType.CLASSROOM, 10, ['Piano', 'Tableau'], 'Salle 2 - Ancienne bibliothèque'),
  createRoom('3', Establishment.ANCIENNE_BIBLIOTHEQUE, RoomType.CLASSROOM, 10, ['Piano', 'Tableau'], 'Salle 3 - Ancienne bibliothèque'),
  createRoom('Repetition', Establishment.ANCIENNE_BIBLIOTHEQUE, RoomType.REHEARSAL, 20, ['Piano', 'Chaises', 'Pupitres'], 'Salle de répétition - Ancienne bibliothèque'),
];

// Toutes les salles
export const mockRooms: Room[] = [
  ...chateauMandavitRooms,
  ...leCastelRooms,
  ...ancienneBibliothequeRooms,
];

// Helper pour normaliser les emails (enlever les accents)
const normalizeEmail = (str: string): string => {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
};

// Helper pour créer un professeur
const createTeacher = (
  firstName: string,
  lastName: string,
  teacherId: string,
  instrumentIds: string[],
  responsibilities: Teacher['responsibilities'] = [],
  contractType: ContractType = ContractType.PERMANENT,
  hourlyRate: number = 50
): Teacher => ({
  id: `teacher-${teacherId.toLowerCase()}`,
  email: `${normalizeEmail(firstName)}.${normalizeEmail(lastName)}@conservatoire.fr`,
  password: 'teacher123',
  firstName,
  lastName,
  role: UserRole.TEACHER,
  teacherId,
  hireDate: oneYearAgo,
  contractType,
  hourlyRate,
  instruments: instrumentIds,
  responsibilities,
  courses: [],
  workingHours: {
    weeklyHours: 20,
    schedule: {
      1: { startTime: '09:00', endTime: '12:00' }, // Lundi
      3: { startTime: '14:00', endTime: '18:00' }, // Mercredi
    },
  },
  absences: [],
  isActive: true,
  createdAt: oneYearAgo,
  updatedAt: now,
});

// Professeurs - Direction et Administration
export const mockTeachers: Teacher[] = [
  // Direction
  createTeacher('Frédéric', 'Fauré', 'DIR001', [], [
    {
      id: 'resp-dir-001',
      title: 'Directeur',
      description: 'Direction du conservatoire',
      startDate: oneYearAgo,
    },
  ]),
  
  // Administration
  createTeacher('Cindy', 'Coulat', 'ADM001', [], [
    {
      id: 'resp-scol-001',
      title: 'Scolarité',
      description: 'Responsable de la scolarité',
      startDate: oneYearAgo,
    },
  ]),
  createTeacher('Jean-Pierre', 'Maïa', 'ADM002', [], [
    {
      id: 'resp-tech-001',
      title: 'Technique',
      description: 'Responsable technique',
      startDate: oneYearAgo,
    },
  ]),
  createTeacher('Sarah', 'Rebière', 'ADM003', [], [
    {
      id: 'resp-cult-001',
      title: 'Action culturelle',
      description: 'Responsable de l\'action culturelle',
      startDate: oneYearAgo,
    },
  ]),

  // Département cordes
  createTeacher('Camille', 'Leycuras', 'T001', ['inst-violon']),
  createTeacher('Guillaume', 'Rès', 'T002', ['inst-violon']),
  createTeacher('Marie', 'Collet', 'T003', ['inst-alto']),
  createTeacher('Hélène', 'Pineaud', 'T004', ['inst-violoncelle']),
  createTeacher('Esther', 'Brayer', 'T005', ['inst-contrebasse']),

  // Département bois
  createTeacher('Isabelle', 'Desbats', 'T006', ['inst-hautbois']),
  createTeacher('Nathalie', 'Grouet', 'T007', ['inst-flute-traversiere']),
  createTeacher('Lola', 'Lacomme', 'T008', ['inst-clarinette']),
  createTeacher('Julien', 'Deforges', 'T009', ['inst-saxophone']),

  // Département voix
  createTeacher('Pascale', 'Saudray', 'T010', ['inst-chant-lyrique']),

  // Département cuivres
  createTeacher('Elisa', 'Redondo', 'T011', ['inst-trompette']),
  createTeacher('Florian', 'Dzierla', 'T012', ['inst-cor']),
  createTeacher('Jean Nicolas', 'Lozier', 'T013', ['inst-trombone']),
  createTeacher('Jérôme', 'Lallemand', 'T014', ['inst-tuba']),

  // Département musique ancienne
  createTeacher('Anne-Laure', 'Ménard', 'T015', ['inst-clavecin']),
  createTeacher('Céline', 'Daudin', 'T016', ['inst-flute-a-bec']),

  // Département musique traditionnelle
  createTeacher('Quentin', 'Viannais', 'T017', ['inst-cornemuse']),

  // Département polyphonique
  createTeacher('Dominique', 'Defasque', 'T018', ['inst-piano']),
  createTeacher('Viktoria', 'Lalloz', 'T019', ['inst-piano']),
  createTeacher('Antoine', 'Millet', 'T020', ['inst-piano']), // + accompagnement
  createTeacher('Anaïs', 'Winocq', 'T021', ['inst-piano']), // + accompagnement
  createTeacher('Myriam', 'Testavin', 'T022', ['inst-guitare-classique']),
  createTeacher('Romain', 'Faber', 'T023', ['inst-guitare-classique']),
  createTeacher('Alexandre', 'Capdevielle-Darré', 'T024', ['inst-percussions-orchestre']),
  createTeacher('Sarah', 'Bertocchi', 'T025', ['inst-harpe']),
  createTeacher('Pascal', 'Copeaux', 'T026', ['inst-orgue']),

  // Département Musiques Actuelles
  createTeacher('Alexandre', 'Castéra', 'T027', ['inst-batterie']),
  createTeacher('Thomas', 'Saint-Laurent', 'T028', ['inst-guitare-electrique']),
  createTeacher('Alexandre', 'Turco', 'T029', ['inst-guitare-electrique']),
  createTeacher('Jesús', 'García González', 'T030', ['inst-guitare-basse']),
  createTeacher('Pauline', 'Ducasse', 'T031', ['inst-chant-moderne']),

  // Formation musicale
  createTeacher('Pascale', 'Bergeon', 'T032', [], [], ContractType.PERMANENT, 45), // + éveil et Jardin musical
  createTeacher('Line', 'Nemtanu', 'T033', [], [], ContractType.PERMANENT, 45),
  createTeacher('Véronique', 'Rioux', 'T034', [], [], ContractType.PERMANENT, 45),
  createTeacher('Lou', 'Delebecque', 'T035', [], [], ContractType.PERMANENT, 45), // + Parcours découverte
  createTeacher('Gilles', 'Bordonneau', 'T036', [], [
    {
      id: 'resp-arr-001',
      title: 'Arrangeur - Compositeur',
      description: 'Arrangeur et compositeur',
      startDate: oneYearAgo,
    },
  ], ContractType.PERMANENT, 50),
];

// Helper pour trouver un instrument par ID
const findInstrument = (id: string) => mockInstruments.find(inst => inst.id === id);
// Helper pour trouver un professeur par ID
const findTeacher = (id: string) => mockTeachers.find(teacher => teacher.id === id);
// Helper pour trouver une salle par ID
const findRoom = (id: string) => mockRooms.find(room => room.id === id);

// Helper pour créer un élève
const createStudent = (
  firstName: string,
  lastName: string,
  studentId: string,
  dateOfBirth: Date,
  level: Level,
  status: StudentStatus = StudentStatus.ACTIVE
): Student => ({
  id: `student-${studentId.toLowerCase()}`,
  email: `${normalizeEmail(firstName)}.${normalizeEmail(lastName)}@example.com`,
  password: 'student123',
  firstName,
  lastName,
  role: UserRole.STUDENT,
  studentId,
  dateOfBirth,
  enrollmentDate: sixMonthsAgo,
  status,
  currentLevel: level,
  instruments: [],
  enrollments: [],
  payments: [],
  courses: [],
  isActive: true,
  createdAt: sixMonthsAgo,
  updatedAt: now,
});

// Élèves - 30 élèves d'exemple
export const mockStudents: Student[] = [
  createStudent('Marie', 'Dupont', 'STU001', new Date(2010, 5, 15), Level.BEGINNER),
  createStudent('Lucas', 'Martin', 'STU002', new Date(2008, 3, 20), Level.INTERMEDIATE),
  createStudent('Emma', 'Bernard', 'STU003', new Date(2011, 7, 10), Level.BEGINNER),
  createStudent('Hugo', 'Petit', 'STU004', new Date(2009, 1, 25), Level.BEGINNER),
  createStudent('Léa', 'Robert', 'STU005', new Date(2012, 9, 5), Level.BEGINNER),
  createStudent('Nathan', 'Richard', 'STU006', new Date(2007, 11, 18), Level.INTERMEDIATE),
  createStudent('Chloé', 'Durand', 'STU007', new Date(2010, 4, 22), Level.BEGINNER),
  createStudent('Thomas', 'Dubois', 'STU008', new Date(2008, 6, 30), Level.INTERMEDIATE),
  createStudent('Manon', 'Moreau', 'STU009', new Date(2011, 2, 14), Level.BEGINNER),
  createStudent('Alexandre', 'Laurent', 'STU010', new Date(2009, 8, 8), Level.BEGINNER),
  createStudent('Camille', 'Simon', 'STU011', new Date(2010, 0, 12), Level.BEGINNER),
  createStudent('Maxime', 'Michel', 'STU012', new Date(2007, 5, 28), Level.INTERMEDIATE),
  createStudent('Julie', 'Garcia', 'STU013', new Date(2011, 10, 3), Level.BEGINNER),
  createStudent('Antoine', 'David', 'STU014', new Date(2008, 7, 16), Level.INTERMEDIATE),
  createStudent('Sarah', 'Bertrand', 'STU015', new Date(2009, 3, 7), Level.BEGINNER),
  createStudent('Paul', 'Roux', 'STU016', new Date(2006, 9, 20), Level.ADVANCED),
  createStudent('Inès', 'Vincent', 'STU017', new Date(2010, 1, 11), Level.BEGINNER),
  createStudent('Louis', 'Fournier', 'STU018', new Date(2008, 4, 26), Level.INTERMEDIATE),
  createStudent('Zoé', 'Girard', 'STU019', new Date(2011, 6, 9), Level.BEGINNER),
  createStudent('Raphaël', 'Bonnet', 'STU020', new Date(2007, 8, 15), Level.INTERMEDIATE),
  createStudent('Léna', 'Dupuis', 'STU021', new Date(2010, 11, 2), Level.BEGINNER),
  createStudent('Noah', 'Lambert', 'STU022', new Date(2009, 0, 19), Level.BEGINNER),
  createStudent('Lilou', 'Fontaine', 'STU023', new Date(2011, 4, 13), Level.BEGINNER),
  createStudent('Gabriel', 'Rousseau', 'STU024', new Date(2008, 2, 24), Level.INTERMEDIATE),
  createStudent('Mia', 'Blanc', 'STU025', new Date(2010, 10, 6), Level.BEGINNER),
  createStudent('Ethan', 'Garnier', 'STU026', new Date(2007, 7, 31), Level.INTERMEDIATE),
  createStudent('Louna', 'Leroy', 'STU027', new Date(2009, 5, 17), Level.BEGINNER),
  createStudent('Enzo', 'Mathieu', 'STU028', new Date(2008, 9, 4), Level.INTERMEDIATE),
  createStudent('Rose', 'Clement', 'STU029', new Date(2011, 1, 21), Level.BEGINNER),
  createStudent('Jules', 'Gautier', 'STU030', new Date(2006, 10, 29), Level.ADVANCED),
];

// Helper pour créer un cours
const createCourse = (
  title: string,
  instrumentId: string,
  teacherId: string,
  roomId: string,
  dayOfWeek: number,
  startTime: string,
  endTime: string,
  level: Level,
  type: CourseType = CourseType.GROUP,
  maxStudents: number = 10
): Course => {
  const instrument = findInstrument(instrumentId)!;
  const teacher = findTeacher(teacherId)!;
  const room = findRoom(roomId)!;
  
  if (!room) {
    throw new Error(`Room not found: ${roomId} for course ${title}. Available rooms: ${mockRooms.map(r => r.id).join(', ')}`);
  }
  
  return {
    id: `course-${instrumentId}-${teacherId}-${dayOfWeek}`,
    title,
    type,
    instrumentId,
    instrument,
    teacherId,
    teacher,
    roomId,
    room,
    level,
    maxStudents,
    currentStudents: 0,
    students: [],
    lessons: [],
    schedule: {
      dayOfWeek,
      startTime,
      endTime,
      recurrence: RecurrenceType.WEEKLY,
    },
    startDate: new Date(now.getFullYear(), 8, 1), // 1er septembre
    endDate: new Date(now.getFullYear() + 1, 5, 30), // 30 juin
    status: CourseStatus.ACTIVE,
    description: `Cours de ${instrument.name} - ${title}`,
    price: 300,
    createdAt: sixMonthsAgo,
    updatedAt: now,
  };
};

// Cours - Plusieurs cours avec horaires variés
// dayOfWeek: 0=dimanche, 1=lundi, 2=mardi, 3=mercredi, 4=jeudi, 5=vendredi, 6=samedi
export const mockCourses: Course[] = [
  // Lundi (1)
  createCourse('Violon Débutant', 'inst-violon', 'teacher-t001', 'room-chateau_mandavit-1', 1, '14:00', '15:30', Level.BEGINNER),
  createCourse('Piano Intermédiaire', 'inst-piano', 'teacher-t018', 'room-chateau_mandavit-2', 1, '16:00', '17:00', Level.INTERMEDIATE, CourseType.INDIVIDUAL, 1),
  createCourse('Guitare Classique', 'inst-guitare-classique', 'teacher-t022', 'room-chateau_mandavit-3', 1, '17:30', '18:30', Level.BEGINNER),
  
  // Mardi (2)
  createCourse('Flûte Traversière', 'inst-flute-traversiere', 'teacher-t007', 'room-chateau_mandavit-4', 2, '14:00', '15:00', Level.BEGINNER),
  createCourse('Saxophone', 'inst-saxophone', 'teacher-t009', 'room-chateau_mandavit-5', 2, '15:30', '16:30', Level.INTERMEDIATE),
  createCourse('Piano Débutant', 'inst-piano', 'teacher-t019', 'room-chateau_mandavit-6', 2, '17:00', '18:00', Level.BEGINNER, CourseType.INDIVIDUAL, 1),
  
  // Mercredi (3)
  createCourse('Violon Intermédiaire', 'inst-violon', 'teacher-t002', 'room-chateau_mandavit-7', 3, '14:00', '15:30', Level.INTERMEDIATE),
  createCourse('Clarinette', 'inst-clarinette', 'teacher-t008', 'room-chateau_mandavit-8', 3, '16:00', '17:00', Level.BEGINNER),
  createCourse('Batterie', 'inst-batterie', 'teacher-t027', 'room-le_castel-a', 3, '17:30', '18:30', Level.BEGINNER),
  
  // Jeudi (4)
  createCourse('Alto', 'inst-alto', 'teacher-t003', 'room-chateau_mandavit-9', 4, '14:00', '15:00', Level.BEGINNER),
  createCourse('Trompette', 'inst-trompette', 'teacher-t011', 'room-chateau_mandavit-10', 4, '15:30', '16:30', Level.BEGINNER),
  createCourse('Guitare Électrique', 'inst-guitare-electrique', 'teacher-t028', 'room-le_castel-b', 4, '17:00', '18:00', Level.BEGINNER),
  
  // Vendredi (5)
  createCourse('Violoncelle', 'inst-violoncelle', 'teacher-t004', 'room-chateau_mandavit-11', 5, '14:00', '15:00', Level.BEGINNER),
  createCourse('Piano Jazz', 'inst-piano-jazz', 'teacher-t020', 'room-chateau_mandavit-12', 5, '15:30', '16:30', Level.INTERMEDIATE),
  createCourse('Chant Moderne', 'inst-chant-moderne', 'teacher-t031', 'room-chateau_mandavit-13', 5, '17:00', '18:00', Level.BEGINNER),
  
  // Samedi (6)
  createCourse('Percussions d\'orchestre', 'inst-percussions-orchestre', 'teacher-t024', 'room-chateau_mandavit-14', 6, '10:00', '11:30', Level.BEGINNER),
  createCourse('Harpe', 'inst-harpe', 'teacher-t025', 'room-chateau_mandavit-15', 6, '14:00', '15:00', Level.INTERMEDIATE, CourseType.INDIVIDUAL, 1),
  createCourse('Guitare Basse', 'inst-guitare-basse', 'teacher-t030', 'room-le_castel-c', 6, '15:30', '16:30', Level.BEGINNER),
  
  // Cours supplémentaires pour couvrir tous les emplacements et plus d'instruments
  // Lundi - Ancienne bibliothèque
  createCourse('Hautbois', 'inst-hautbois', 'teacher-t006', 'room-ancienne_bibliotheque-1', 1, '09:00', '10:00', Level.BEGINNER),
  createCourse('Contrebasse', 'inst-contrebasse', 'teacher-t005', 'room-ancienne_bibliotheque-2', 1, '10:30', '11:30', Level.INTERMEDIATE),
  createCourse('Cor', 'inst-cor', 'teacher-t012', 'room-ancienne_bibliotheque-3', 1, '14:00', '15:00', Level.INTERMEDIATE),
  
  // Mardi - Le Castel
  createCourse('Trombone', 'inst-trombone', 'teacher-t013', 'room-le_castel-d', 2, '09:00', '10:00', Level.BEGINNER),
  createCourse('Tuba', 'inst-tuba', 'teacher-t014', 'room-le_castel-e', 2, '10:30', '11:30', Level.INTERMEDIATE),
  createCourse('Chant Lyrique', 'inst-chant-lyrique', 'teacher-t010', 'room-le_castel-f', 2, '14:00', '15:00', Level.BEGINNER),
  
  // Mercredi - Ancienne bibliothèque
  createCourse('Clavecin', 'inst-clavecin', 'teacher-t015', 'room-ancienne_bibliotheque-1', 3, '09:00', '10:00', Level.INTERMEDIATE),
  createCourse('Flûte à bec', 'inst-flute-a-bec', 'teacher-t016', 'room-ancienne_bibliotheque-2', 3, '10:30', '11:30', Level.BEGINNER),
  createCourse('Orgue', 'inst-orgue', 'teacher-t026', 'room-ancienne_bibliotheque-3', 3, '14:00', '15:00', Level.ADVANCED),
  
  // Jeudi - Le Castel
  createCourse('Cornemuse', 'inst-cornemuse', 'teacher-t017', 'room-le_castel-g', 4, '09:00', '10:00', Level.INTERMEDIATE),
  createCourse('Harpe celtique', 'inst-harpe-celtique', 'teacher-t025', 'room-le_castel-a', 4, '10:30', '11:30', Level.INTERMEDIATE),
  createCourse('Grande harpe', 'inst-grande-harpe', 'teacher-t025', 'room-ancienne_bibliotheque-repetition', 4, '14:00', '15:00', Level.ADVANCED, CourseType.INDIVIDUAL, 1),
  
  // Vendredi - Ancienne bibliothèque
  createCourse('Formation Musicale', 'inst-piano', 'teacher-t032', 'room-ancienne_bibliotheque-1', 5, '09:00', '10:00', Level.BEGINNER),
  createCourse('Éveil Musical', 'inst-piano', 'teacher-t032', 'room-ancienne_bibliotheque-2', 5, '10:30', '11:30', Level.BEGINNER),
  createCourse('Jardin Musical', 'inst-piano', 'teacher-t032', 'room-ancienne_bibliotheque-3', 5, '14:00', '15:00', Level.BEGINNER),
  
  // Samedi - Le Castel et Ancienne bibliothèque
  createCourse('Guitare Classique Avancée', 'inst-guitare-classique', 'teacher-t023', 'room-le_castel-d', 6, '09:00', '10:00', Level.ADVANCED),
  createCourse('Piano Avancé', 'inst-piano', 'teacher-t021', 'room-le_castel-e', 6, '10:30', '11:30', Level.ADVANCED, CourseType.INDIVIDUAL, 1),
  createCourse('Violon Avancé', 'inst-violon', 'teacher-t001', 'room-ancienne_bibliotheque-1', 6, '09:00', '10:00', Level.ADVANCED, CourseType.INDIVIDUAL, 1),
];

// Helper pour générer des leçons pour un cours
const generateLessonsForCourse = (course: Course, weeks: number = 8): Lesson[] => {
  const lessons: Lesson[] = [];
  const startDate = new Date(course.startDate);
  
  // dayOfWeek est déjà au format JavaScript (0=dimanche, 1=lundi, etc.)
  const targetDayOfWeek = course.schedule.dayOfWeek;
  
  // Trouver le premier jour de la semaine correspondant au dayOfWeek
  const firstLessonDate = new Date(startDate);
  const currentDay = firstLessonDate.getDay(); // 0=dimanche, 1=lundi, etc.
  const dayDiff = targetDayOfWeek - currentDay;
  
  if (dayDiff < 0) {
    firstLessonDate.setDate(firstLessonDate.getDate() + 7 + dayDiff);
  } else if (dayDiff > 0) {
    firstLessonDate.setDate(firstLessonDate.getDate() + dayDiff);
  }
  // Si dayDiff === 0, on est déjà sur le bon jour
  
  // Générer des leçons pour toutes les semaines de l'année scolaire
  const endDate = new Date(now.getFullYear() + 1, 5, 30); // 30 juin de l'année suivante
  
  for (let week = 0; week < weeks; week++) {
    const lessonDate = new Date(firstLessonDate);
    lessonDate.setDate(firstLessonDate.getDate() + week * 7);
    lessonDate.setHours(0, 0, 0, 0);
    
    // Créer des leçons pour toutes les dates entre le début et la fin de l'année scolaire
    if (lessonDate >= startDate && lessonDate <= endDate) {
      const lesson: Lesson = {
        id: `lesson-${course.id}-${week}`,
        courseId: course.id,
        course,
        title: course.title,
        date: lessonDate,
        startTime: course.schedule.startTime,
        endTime: course.schedule.endTime,
        roomId: course.roomId,
        room: course.room,
        teacherId: course.teacherId,
        teacher: course.teacher,
        students: [],
        status: LessonStatus.SCHEDULED,
        type: LessonType.REGULAR,
        createdAt: sixMonthsAgo,
        updatedAt: now,
      };
      lessons.push(lesson);
    }
  }
  
  return lessons;
};

// Générer des leçons pour tous les cours (36 semaines = année scolaire complète)
export const mockLessons: Lesson[] = mockCourses.flatMap(course => generateLessonsForCourse(course, 36));

/**
 * Génère des leçons récurrentes pour un cours à partir de son planning
 */
function generateRecurringLessonsForCourse(course: Course, existingLessons: Lesson[] = []): Lesson[] {
  // Générer des leçons récurrentes si le cours a un schedule
  if (!course.schedule || course.schedule.recurrence !== RecurrenceType.WEEKLY) {
    return [];
  }

  // Récupérer les leçons existantes pour ce cours
  const existingCourseLessons = existingLessons.filter(l => l.courseId === course.id);
  const existingDates = new Set(
    existingCourseLessons.map(l => {
      const date = l.date instanceof Date ? l.date : new Date(l.date);
      return date.toISOString().split('T')[0];
    })
  );

  const lessons: Lesson[] = [];
  const startDate = new Date(course.startDate);
  const endDate = new Date(course.endDate);
  const targetDayOfWeek = course.schedule.dayOfWeek;

  // Étendre la période de génération jusqu'à la fin de l'année scolaire suivante
  // pour avoir des données visibles quelle que soit la date du calendrier
  const currentYear = new Date().getFullYear();
  const endYear = currentYear + 1;
  const extendedEndDate = new Date(endYear, 5, 30); // 30 juin de l'année suivante
  const finalEndDate = endDate > extendedEndDate ? endDate : extendedEndDate;

  // Trouver le premier jour de la semaine correspondant au dayOfWeek
  const firstLessonDate = new Date(startDate);
  const currentDay = firstLessonDate.getDay();
  const dayDiff = targetDayOfWeek - currentDay;

  if (dayDiff < 0) {
    firstLessonDate.setDate(firstLessonDate.getDate() + 7 + dayDiff);
  } else if (dayDiff > 0) {
    firstLessonDate.setDate(firstLessonDate.getDate() + dayDiff);
  }

  // Générer des leçons pour toutes les semaines entre startDate et finalEndDate
  let lessonDate = new Date(firstLessonDate);
  let week = 0;

  while (lessonDate <= finalEndDate) {
    if (lessonDate >= startDate) {
      const dateKey = lessonDate.toISOString().split('T')[0];
      // Ne générer que si la leçon n'existe pas déjà
      if (!existingDates.has(dateKey)) {
        // Générer un ID unique basé sur la date
        const dateStr = dateKey.replace(/-/g, '');
        const lesson: Lesson = {
          id: `lesson-${course.id}-${dateStr}`,
          courseId: course.id,
          course,
          title: course.title,
          date: new Date(lessonDate),
          startTime: course.schedule.startTime,
          endTime: course.schedule.endTime,
          roomId: course.roomId,
          room: course.room,
          teacherId: course.teacherId,
          teacher: course.teacher,
          students: [],
          status: LessonStatus.SCHEDULED,
          type: LessonType.REGULAR,
          createdAt: course.createdAt,
          updatedAt: course.updatedAt,
        };
        lessons.push(lesson);
      }
    }
    week++;
    lessonDate = new Date(firstLessonDate);
    lessonDate.setDate(firstLessonDate.getDate() + week * 7);
    lessonDate.setHours(0, 0, 0, 0);
  }

  // Retourner les leçons existantes + les nouvelles générées
  return [...existingCourseLessons, ...lessons];
}

/**
 * Initialise toutes les données mockées dans le localStorage
 * @param forceUpdate - Si true, force la mise à jour même si des données existent déjà
 */
export function initializeMockData(forceUpdate: boolean = false): void {
  // Charger les données du JSON
  let jsonData: {
    courses?: Course[];
    lessons?: Lesson[];
    instruments?: Instrument[];
    rooms?: Room[];
    teachers?: Teacher[];
    students?: Student[];
  } = {};
  
  try {
    const loadedData = loadSampleData();
    jsonData = {
      courses: loadedData.courses,
      lessons: loadedData.lessons,
      instruments: loadedData.instruments,
      rooms: loadedData.rooms,
      teachers: loadedData.teachers,
      students: loadedData.students,
    };
  } catch (error) {
    console.warn('Erreur lors du chargement des données JSON, utilisation des données mockées uniquement:', error);
  }

  if (forceUpdate) {
    // Fusionner les données : priorité au JSON pour les cours et leçons
    const mergedInstruments = [...(jsonData.instruments || []), ...mockInstruments];
    const uniqueInstruments = Array.from(
      new Map(mergedInstruments.map(inst => [inst.id, inst])).values()
    );
    
    const mergedRooms = [...(jsonData.rooms || []), ...mockRooms];
    const uniqueRooms = Array.from(
      new Map(mergedRooms.map(room => [room.id, room])).values()
    );
    
    const mergedTeachers = [...(jsonData.teachers || []), ...mockTeachers];
    const uniqueTeachers = Array.from(
      new Map(mergedTeachers.map(teacher => [teacher.id, teacher])).values()
    );
    
    const mergedStudents = [...(jsonData.students || []), ...mockStudents];
    const uniqueStudents = Array.from(
      new Map(mergedStudents.map(student => [student.id, student])).values()
    );
    
    // Priorité aux cours du JSON
    const finalCourses = jsonData.courses && jsonData.courses.length > 0 
      ? jsonData.courses 
      : mockCourses;
    
    console.log(`[initializeMockData] Cours chargés: ${finalCourses.length} (JSON: ${jsonData.courses?.length || 0}, Mock: ${mockCourses.length})`);
    
    // Pour les leçons : utiliser celles du JSON et générer des leçons récurrentes pour les cours qui n'en ont pas
    let finalLessons: Lesson[] = [];
    if (jsonData.lessons && jsonData.lessons.length > 0) {
      // Commencer avec les leçons existantes du JSON
      finalLessons = [...jsonData.lessons];
      console.log(`[initializeMockData] Leçons existantes du JSON: ${finalLessons.length}`);
      
      // Générer des leçons récurrentes pour tous les cours du JSON
      if (jsonData.courses && jsonData.courses.length > 0) {
        jsonData.courses.forEach(course => {
          const beforeCount = finalLessons.length;
          const courseLessons = generateRecurringLessonsForCourse(course, finalLessons);
          // Utiliser un Set pour éviter les doublons basés sur l'ID
          const existingLessonIds = new Set(finalLessons.map(l => l.id));
          // Ajouter seulement les nouvelles leçons (celles qui n'existent pas déjà)
          courseLessons.forEach(lesson => {
            if (!existingLessonIds.has(lesson.id)) {
              finalLessons.push(lesson);
              existingLessonIds.add(lesson.id);
            }
          });
          const addedCount = finalLessons.length - beforeCount;
          console.log(`[initializeMockData] Cours "${course.title}": ${courseLessons.length} leçons générées, ${addedCount} ajoutées (total: ${finalLessons.length})`);
        });
      }
    } else {
      finalLessons = mockLessons;
      console.log(`[initializeMockData] Aucune leçon JSON, utilisation des leçons mockées: ${finalLessons.length}`);
    }
    
    // Debug: afficher le nombre total de leçons
    console.log(`[initializeMockData] Total final - Cours: ${finalCourses.length}, Leçons: ${finalLessons.length}`);
    
    // Forcer la mise à jour de toutes les données (en supprimant les références circulaires)
    StorageService.set('users', mockUsers);
    StorageService.set('instruments', uniqueInstruments);
    StorageService.set('rooms', uniqueRooms);
    StorageService.set('teachers', sanitizeTeachersForStorage(uniqueTeachers));
    StorageService.set('students', sanitizeStudentsForStorage(uniqueStudents));
    StorageService.set('courses', sanitizeCoursesForStorage(finalCourses));
    StorageService.set('lessons', sanitizeLessonsForStorage(finalLessons));
  } else {
    // Initialiser seulement si les données n'existent pas
    StorageService.init('users', mockUsers);
    
    // Pour les instruments : fusionner les instruments existants avec les mockés et JSON
    const existingInstruments = StorageService.get<Instrument[]>('instruments') || [];
    const existingIds = new Set(existingInstruments.map(i => i.id));
    
    // Fusionner JSON + mockés
    const allInstruments = [...(jsonData.instruments || []), ...mockInstruments];
    const missingInstruments = allInstruments.filter(mock => !existingIds.has(mock.id));
    const mergedInstruments = [...existingInstruments, ...missingInstruments];
    
    // Si aucun instrument n'existait, initialiser avec tous
    if (existingInstruments.length === 0) {
      const uniqueInstruments = Array.from(
        new Map(mergedInstruments.map(inst => [inst.id, inst])).values()
      );
      StorageService.set('instruments', uniqueInstruments);
    } else if (missingInstruments.length > 0) {
      // Mettre à jour avec les instruments fusionnés
      StorageService.set('instruments', mergedInstruments);
    }
    
    // Toujours forcer la mise à jour des salles pour garantir qu'elles sont présentes
    const mergedRooms = [...(jsonData.rooms || []), ...mockRooms];
    const uniqueRooms = Array.from(
      new Map(mergedRooms.map(room => [room.id, room])).values()
    );
    StorageService.set('rooms', uniqueRooms);
    
    // Toujours forcer la mise à jour des professeurs pour inclure tous les nouveaux
    const mergedTeachers = [...(jsonData.teachers || []), ...mockTeachers];
    const uniqueTeachers = Array.from(
      new Map(mergedTeachers.map(teacher => [teacher.id, teacher])).values()
    );
    StorageService.set('teachers', sanitizeTeachersForStorage(uniqueTeachers));
    
    // Toujours forcer la mise à jour des élèves pour inclure tous les nouveaux
    const mergedStudents = [...(jsonData.students || []), ...mockStudents];
    const uniqueStudents = Array.from(
      new Map(mergedStudents.map(student => [student.id, student])).values()
    );
    StorageService.set('students', sanitizeStudentsForStorage(uniqueStudents));
    
    // Priorité aux cours du JSON s'ils existent
    if (jsonData.courses && jsonData.courses.length > 0) {
      StorageService.set('courses', sanitizeCoursesForStorage(jsonData.courses));
    } else {
      StorageService.init('courses', sanitizeCoursesForStorage(mockCourses));
    }
    
    // Pour les leçons : utiliser celles du JSON et générer des leçons récurrentes pour les cours qui n'en ont pas
    let finalLessons: Lesson[] = [];
    if (jsonData.lessons && jsonData.lessons.length > 0) {
      // Commencer avec les leçons existantes du JSON
      finalLessons = [...jsonData.lessons];
      console.log(`[initializeMockData] Leçons existantes du JSON: ${finalLessons.length}`);
      
      // Générer des leçons récurrentes pour tous les cours du JSON
      if (jsonData.courses && jsonData.courses.length > 0) {
        jsonData.courses.forEach(course => {
          const beforeCount = finalLessons.length;
          const courseLessons = generateRecurringLessonsForCourse(course, finalLessons);
          // Utiliser un Set pour éviter les doublons basés sur l'ID
          const existingLessonIds = new Set(finalLessons.map(l => l.id));
          // Ajouter seulement les nouvelles leçons (celles qui n'existent pas déjà)
          courseLessons.forEach(lesson => {
            if (!existingLessonIds.has(lesson.id)) {
              finalLessons.push(lesson);
              existingLessonIds.add(lesson.id);
            }
          });
          const addedCount = finalLessons.length - beforeCount;
          console.log(`[initializeMockData] Cours "${course.title}": ${courseLessons.length} leçons générées, ${addedCount} ajoutées (total: ${finalLessons.length})`);
        });
      }
      StorageService.set('lessons', sanitizeLessonsForStorage(finalLessons));
      console.log(`[initializeMockData] Leçons stockées dans le localStorage: ${finalLessons.length}`);
    } else {
      StorageService.set('lessons', sanitizeLessonsForStorage(mockLessons));
      console.log(`[initializeMockData] Aucune leçon JSON, utilisation des leçons mockées: ${mockLessons.length}`);
    }
  }
}

