import { Navigate } from 'react-router-dom';
import { ROUTES } from '../../../shared/constants/routes';

export default function FamilyPage() {
  return <Navigate to={ROUTES.PORTAL_FAMILY_IDENTITY} replace />;
}

