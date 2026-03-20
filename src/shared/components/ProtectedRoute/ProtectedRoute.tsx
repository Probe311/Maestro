import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { UserRole } from '../../constants/roles';
import { ROUTES } from '../../constants/routes';

export interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: UserRole | UserRole[];
  redirectTo?: string;
}

export default function ProtectedRoute({
  children,
  requiredRole,
  redirectTo = ROUTES.LOGIN,
}: ProtectedRouteProps) {
  const { isAuthenticated, hasRole } = useAuthStore();

  // Vérifier l'authentification
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  // Vérifier le rôle si requis
  if (requiredRole && !hasRole(requiredRole)) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return <>{children}</>;
}

