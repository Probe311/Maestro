import { Navigate } from 'react-router-dom';
import { ROUTES } from '../../../shared/constants/routes';

export default function StudentsPage() {
  // Rediriger vers le premier élève disponible
  // En production, cela devrait récupérer la liste des élèves
  const firstStudentId = '1';
  return <Navigate to={ROUTES.PORTAL_STUDENT_IDENTITY(firstStudentId)} replace />;
}

