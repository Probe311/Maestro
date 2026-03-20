import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '../shared/store/authStore';
import { ProtectedRoute } from '../shared/components/ProtectedRoute';
import { DashboardLayout } from '../shared/layouts/DashboardLayout';
import { ToastContainer } from '../shared/components/Toast';
import { ROUTES } from '../shared/constants/routes';
import { UserRole } from '../shared/constants/roles';
import LoginPage from '../features/auth/pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import StudentsPage from '../features/students/pages/StudentsPage';
import StudentDetailPage from '../features/students/pages/StudentDetailPage';
import TeachersPage from '../features/teachers/pages/TeachersPage';
import TeacherDetailPage from '../features/teachers/pages/TeacherDetailPage';
import PlanningPage from '../features/planning/pages/PlanningPage';
import InstrumentsPage from '../features/instruments/pages/InstrumentsPage';
import InstrumentDetailPage from '../features/instruments/pages/InstrumentDetailPage';
import DocumentsPage from '../features/documents/pages/DocumentsPage';
import EnrollmentsPage from '../features/enrollments/pages/EnrollmentsPage';
import EnrollmentDetailPage from '../features/enrollments/pages/EnrollmentDetailPage';
import RoomsPage from '../features/rooms/pages/RoomsPage';
import RoomDetailPage from '../features/rooms/pages/RoomDetailPage';
import GroupsPage from '../features/groups/pages/GroupsPage';
import GroupDetailPage from '../features/groups/pages/GroupDetailPage';
import EvaluationsPage from '../features/evaluations/pages/EvaluationsPage';
import ExamSessionsPage from '../features/evaluations/pages/ExamSessionsPage';
import AnnouncementsPage from '../features/communication/pages/AnnouncementsPage';
import MessagesPage from '../features/communication/pages/MessagesPage';
import AdminPage from '../features/admin/pages/AdminPage';

function App() {
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    // Vérifier l'authentification au chargement
    checkAuth();
  }, [checkAuth]);

  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <ToastContainer />
      <Routes>
        {/* Route publique */}
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />

        {/* Routes protégées avec layout */}
        <Route
          path={ROUTES.HOME}
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <DashboardPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* Routes Admin/Secrétaire */}
        <Route
          path={ROUTES.STUDENTS}
          element={
            <ProtectedRoute requiredRole={[UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR, UserRole.TEACHER]}>
              <DashboardLayout>
                <StudentsPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.STUDENT_DETAIL(':id')}
          element={
            <ProtectedRoute requiredRole={[UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR, UserRole.TEACHER]}>
              <DashboardLayout>
                <StudentDetailPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.TEACHERS}
          element={
            <ProtectedRoute requiredRole={[UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR]}>
              <DashboardLayout>
                <TeachersPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.TEACHER_DETAIL(':id')}
          element={
            <ProtectedRoute requiredRole={[UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR]}>
              <DashboardLayout>
                <TeacherDetailPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.PLANNING}
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <PlanningPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.INSTRUMENTS}
          element={
            <ProtectedRoute requiredRole={[UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR, UserRole.TEACHER]}>
              <DashboardLayout>
                <InstrumentsPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.INSTRUMENT_DETAIL(':id')}
          element={
            <ProtectedRoute requiredRole={[UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR, UserRole.TEACHER]}>
              <DashboardLayout>
                <InstrumentDetailPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.DOCUMENTS}
          element={
            <ProtectedRoute requiredRole={[UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR, UserRole.TEACHER]}>
              <DashboardLayout>
                <DocumentsPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.ENROLLMENTS}
          element={
            <ProtectedRoute requiredRole={[UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR]}>
              <DashboardLayout>
                <EnrollmentsPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.ENROLLMENT_DETAIL(':id')}
          element={
            <ProtectedRoute requiredRole={[UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR]}>
              <DashboardLayout>
                <EnrollmentDetailPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.ROOMS}
          element={
            <ProtectedRoute requiredRole={[UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR]}>
              <DashboardLayout>
                <RoomsPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.ROOM_DETAIL(':id')}
          element={
            <ProtectedRoute requiredRole={[UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR]}>
              <DashboardLayout>
                <RoomDetailPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.GROUPS}
          element={
            <ProtectedRoute requiredRole={[UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR, UserRole.TEACHER]}>
              <DashboardLayout>
                <GroupsPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.GROUP_DETAIL(':id')}
          element={
            <ProtectedRoute requiredRole={[UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR, UserRole.TEACHER]}>
              <DashboardLayout>
                <GroupDetailPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.EVALUATIONS}
          element={
            <ProtectedRoute requiredRole={[UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR, UserRole.TEACHER]}>
              <DashboardLayout>
                <EvaluationsPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.EXAM_SESSIONS}
          element={
            <ProtectedRoute requiredRole={[UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR]}>
              <DashboardLayout>
                <ExamSessionsPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.ANNOUNCEMENTS}
          element={
            <ProtectedRoute requiredRole={[UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR]}>
              <DashboardLayout>
                <AnnouncementsPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.MESSAGES}
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <MessagesPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* Route Administration - Admin et SuperAdmin uniquement */}
        <Route
          path={ROUTES.ADMIN}
          element={
            <ProtectedRoute requiredRole={[UserRole.ADMIN, UserRole.SUPERADMIN]}>
              <DashboardLayout>
                <AdminPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* Route par défaut */}
        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

