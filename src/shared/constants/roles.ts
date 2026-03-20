export enum UserRole {
  ADMIN = 'admin',
  SUPERADMIN = 'superadmin',
  SECRETARY = 'secretary',
  DIRECTOR = 'director',
  TEACHER = 'teacher',
  STUDENT = 'student',
  PARENT = 'parent',
}

export const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.ADMIN]: 'Administrateur',
  [UserRole.SUPERADMIN]: 'Super Administrateur',
  [UserRole.SECRETARY]: 'Secrétaire',
  [UserRole.DIRECTOR]: 'Directeur',
  [UserRole.TEACHER]: 'Professeur',
  [UserRole.STUDENT]: 'Élève',
  [UserRole.PARENT]: 'Parent',
};

export const ROLE_COLORS: Record<UserRole, string> = {
  [UserRole.ADMIN]: 'error',
  [UserRole.SUPERADMIN]: 'error',
  [UserRole.SECRETARY]: 'info',
  [UserRole.DIRECTOR]: 'primary',
  [UserRole.TEACHER]: 'accent',
  [UserRole.STUDENT]: 'success',
  [UserRole.PARENT]: 'info',
};

