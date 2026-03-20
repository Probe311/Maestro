export const ROUTES = {
  // Public
  HOME: '/',
  LOGIN: '/login',
  
  // Admin/Secretary
  ADMIN: '/admin',
  STUDENTS: '/students',
  STUDENT_DETAIL: (id: string) => `/students/${id}`,
  TEACHERS: '/teachers',
  TEACHER_DETAIL: (id: string) => `/teachers/${id}`,
  PLANNING: '/planning',
  INSTRUMENTS: '/instruments',
  INSTRUMENT_DETAIL: (id: string) => `/instruments/${id}`,
  DOCUMENTS: '/documents',
  ENROLLMENTS: '/enrollments',
  ENROLLMENT_DETAIL: (id: string) => `/enrollments/${id}`,
  ROOMS: '/rooms',
  ROOM_DETAIL: (id: string) => `/rooms/${id}`,
  GROUPS: '/groups',
  GROUP_DETAIL: (id: string) => `/groups/${id}`,
  EVALUATIONS: '/evaluations',
  EXAM_SESSIONS: '/exam-sessions',
  ANNOUNCEMENTS: '/announcements',
  MESSAGES: '/messages',
  
  // Teacher
  MY_COURSES: '/my-courses',
  MY_STUDENTS: '/my-students',
  MY_SCHEDULE: '/my-schedule',
  
  // Student/Parent
  MY_PROFILE: '/my-profile',
  MY_COURSES_STUDENT: '/my-courses',
  MY_SCHEDULE_STUDENT: '/my-schedule',
  
  // Portal utilisateur (iMuse)
  PORTAL_HOME: '/portal',
  PORTAL_FAMILY: '/portal/famille',
  PORTAL_FAMILY_IDENTITY: '/portal/famille/identite',
  PORTAL_FAMILY_DOCUMENTS: '/portal/famille/documents',
  PORTAL_STUDENTS: '/portal/eleves',
  PORTAL_STUDENT_DETAIL: (id: string) => `/portal/eleves/${id}`,
  PORTAL_STUDENT_IDENTITY: (id: string) => `/portal/eleves/${id}/identite`,
  PORTAL_STUDENT_COURSES: (id: string) => `/portal/eleves/${id}/cours`,
  PORTAL_STUDENT_HISTORY: (id: string) => `/portal/eleves/${id}/historique`,
  PORTAL_STUDENT_REPERTOIRE: (id: string) => `/portal/eleves/${id}/repertoire`,
  PORTAL_STUDENT_DOCUMENTS: (id: string) => `/portal/eleves/${id}/documents`,
  PORTAL_BILLING: '/portal/facturation',
  PORTAL_ACCESSIBILITY: '/portal/accessibilite',
  PORTAL_PASSWORD: '/portal/mot-de-passe',
} as const;

