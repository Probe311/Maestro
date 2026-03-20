// Statuts élèves
export enum StudentStatus {
  ACTIVE = 'active',
  PENDING = 'pending',
  SUSPENDED = 'suspended',
  GRADUATED = 'graduated',
  CANCELLED = 'cancelled',
}

export const STUDENT_STATUS_LABELS: Record<StudentStatus, string> = {
  [StudentStatus.ACTIVE]: 'Actif',
  [StudentStatus.PENDING]: 'En attente',
  [StudentStatus.SUSPENDED]: 'Suspendu',
  [StudentStatus.GRADUATED]: 'Diplômé',
  [StudentStatus.CANCELLED]: 'Annulé',
};

// Statuts cours
export enum CourseStatus {
  PLANNED = 'planned',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export const COURSE_STATUS_LABELS: Record<CourseStatus, string> = {
  [CourseStatus.PLANNED]: 'Planifié',
  [CourseStatus.ACTIVE]: 'Actif',
  [CourseStatus.COMPLETED]: 'Terminé',
  [CourseStatus.CANCELLED]: 'Annulé',
};

// Statuts leçons
export enum LessonStatus {
  SCHEDULED = 'scheduled',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  ABSENT = 'absent',
  RESCHEDULED = 'rescheduled',
}

export const LESSON_STATUS_LABELS: Record<LessonStatus, string> = {
  [LessonStatus.SCHEDULED]: 'Planifiée',
  [LessonStatus.COMPLETED]: 'Terminée',
  [LessonStatus.CANCELLED]: 'Annulée',
  [LessonStatus.ABSENT]: 'Absence',
  [LessonStatus.RESCHEDULED]: 'Reportée',
};

// Statuts inscriptions
export enum EnrollmentStatus {
  PENDING = 'pending',
  IN_REVIEW = 'in_review',
  APPROVED = 'approved',
  ACTIVE = 'active',
  RENEWED = 'renewed',
  CANCELLED = 'cancelled',
  EXPIRED = 'expired',
}

export const ENROLLMENT_STATUS_LABELS: Record<EnrollmentStatus, string> = {
  [EnrollmentStatus.PENDING]: 'En attente',
  [EnrollmentStatus.IN_REVIEW]: 'En révision',
  [EnrollmentStatus.APPROVED]: 'Approuvée',
  [EnrollmentStatus.ACTIVE]: 'Active',
  [EnrollmentStatus.RENEWED]: 'Renouvelée',
  [EnrollmentStatus.CANCELLED]: 'Annulée',
  [EnrollmentStatus.EXPIRED]: 'Expirée',
};

// Statuts paiements
export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled',
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  [PaymentStatus.PENDING]: 'En attente',
  [PaymentStatus.PAID]: 'Payé',
  [PaymentStatus.OVERDUE]: 'En retard',
  [PaymentStatus.CANCELLED]: 'Annulé',
};

// Types de paiement
export enum PaymentType {
  FULL = 'full',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  SEMESTER = 'semester',
}

export const PAYMENT_TYPE_LABELS: Record<PaymentType, string> = {
  [PaymentType.FULL]: 'Paiement unique',
  [PaymentType.MONTHLY]: 'Mensuel',
  [PaymentType.QUARTERLY]: 'Trimestriel',
  [PaymentType.SEMESTER]: 'Semestriel',
};

// Méthodes de paiement
export enum PaymentMethod {
  CASH = 'cash',
  CHECK = 'check',
  CARD = 'card',
  TRANSFER = 'transfer',
  ONLINE = 'online',
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH]: 'Espèces',
  [PaymentMethod.CHECK]: 'Chèque',
  [PaymentMethod.CARD]: 'Carte bancaire',
  [PaymentMethod.TRANSFER]: 'Virement',
  [PaymentMethod.ONLINE]: 'En ligne',
};

// Statuts de présence
export enum AttendanceStatus {
  PRESENT = 'present',
  ABSENT = 'absent',
  EXCUSED = 'excused',
  LATE = 'late',
}

export const ATTENDANCE_STATUS_LABELS: Record<AttendanceStatus, string> = {
  [AttendanceStatus.PRESENT]: 'Présent',
  [AttendanceStatus.ABSENT]: 'Absent',
  [AttendanceStatus.EXCUSED]: 'Excusé',
  [AttendanceStatus.LATE]: 'En retard',
};

// Niveaux
export enum Level {
  BEGINNER = 'beginner',
  ELEMENTARY = 'elementary',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
  EXPERT = 'expert',
  PROFESSIONAL = 'professional',
}

export const LEVEL_LABELS: Record<Level, string> = {
  [Level.BEGINNER]: 'Débutant',
  [Level.ELEMENTARY]: 'Élémentaire',
  [Level.INTERMEDIATE]: 'Intermédiaire',
  [Level.ADVANCED]: 'Avancé',
  [Level.EXPERT]: 'Expert',
  [Level.PROFESSIONAL]: 'Professionnel',
};

// Statuts de réservation
export { ReservationStatus, RESERVATION_STATUS_LABELS } from '../types/reservation';

