// Re-exports de tous les types
export * from './user';
export * from './student';
export * from './teacher';
export * from './course';
export * from './lesson';
export * from './instrument';
export * from './room';
export * from './enrollment';
export * from './payment';
export * from './document';
export * from './absence';
export * from './common';
export * from './announcement';
export * from './portal';
export * from './reservation';
export * from './group';
export * from './evaluation';
export * from './message';

// Re-exports des enums et types depuis les constantes si nécessaire
export { UserRole } from '../constants/roles';
export { StudentStatus, Level, CourseStatus, LessonStatus, EnrollmentStatus, PaymentStatus, PaymentType, PaymentMethod, AttendanceStatus } from '../constants/status';

