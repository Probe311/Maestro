import { useEffect, useState } from 'react';
import { useAuthStore } from '../../shared/store/authStore';
import { ROUTES } from '../../shared/constants/routes';
import { ROLE_LABELS } from '../../shared/constants/roles';
import { Link } from 'react-router-dom';
import { StudentService } from '../../features/students/services/studentService';
import { TeacherService } from '../../features/teachers/services/teacherService';
import { CourseService } from '../../features/planning/services/courseService';
import { StudentStatus, CourseStatus } from '../../shared/constants/status';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    courses: 0,
  });

  useEffect(() => {
    const students = StudentService.getAll().filter((s) => s.status === StudentStatus.ACTIVE);
    const teachers = TeacherService.getAll().filter((t) => t.isActive);
    const courses = CourseService.getAll().filter((c) => c.status === CourseStatus.ACTIVE);

    setStats({
      students: students.length,
      teachers: teachers.length,
      courses: courses.length,
    });
  }, []);

  return (
    <div className="space-y-8">
      {/* Header moderne */}
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">
              Bienvenue, <span className="text-gradient-primary">{user?.firstName}</span>
            </h1>
            <p className="text-gray-600 text-lg">
              {user ? ROLE_LABELS[user.role] : ''} • Tableau de bord
            </p>
          </div>
        </div>
      </div>

      {/* Layout Bento - Grille flexible avec cartes de tailles variées */}
      <div className="bento-grid">
        {/* Card Élèves - Petite carte */}
        <div className="bento-card-sm group">
          <div className="relative z-10 h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-gray-600 uppercase tracking-wide">Élèves</h3>
              <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30 group-hover:scale-110 transition-transform duration-200">
                <i className="fas fa-user-graduate text-white text-xl" />
              </div>
            </div>
            <div className="flex-1 flex flex-col justify-center">
              <p className="text-4xl font-bold text-gray-900 mb-2">{stats.students}</p>
              <p className="text-sm text-gray-500 flex items-center gap-2">
                <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse"></span>
                Élèves actifs
              </p>
            </div>
          </div>
        </div>

        {/* Card Professeurs - Petite carte */}
        <div className="bento-card-sm group">
          <div className="relative z-10 h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-gray-600 uppercase tracking-wide">Professeurs</h3>
              <div className="w-12 h-12 bg-gradient-to-br from-info-400 to-info-600 rounded-xl flex items-center justify-center shadow-lg shadow-info-500/30 group-hover:scale-110 transition-transform duration-200">
                <i className="fas fa-chalkboard-teacher text-white text-xl" />
              </div>
            </div>
            <div className="flex-1 flex flex-col justify-center">
              <p className="text-4xl font-bold text-gray-900 mb-2">{stats.teachers}</p>
              <p className="text-sm text-gray-500 flex items-center gap-2">
                <span className="w-2 h-2 bg-info-500 rounded-full animate-pulse"></span>
                Professeurs actifs
              </p>
            </div>
          </div>
        </div>

        {/* Card Cours - Grande carte horizontale */}
        <Link
          to={ROUTES.PLANNING}
          className="bento-card-lg group cursor-pointer"
        >
          <div className="relative z-10 h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Voir le planning</h3>
                <p className="text-sm text-gray-500">Accédez au calendrier des cours</p>
              </div>
              <div className="w-16 h-16 bg-gradient-to-br from-info-400 to-info-600 rounded-2xl flex items-center justify-center shadow-lg shadow-info-500/30 group-hover:scale-110 transition-transform duration-200">
                <i className="fas fa-calendar text-white text-2xl" />
              </div>
            </div>
            <div className="flex-1 flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold text-gray-900 mb-1">{stats.courses}</p>
                <p className="text-sm text-gray-500 flex items-center gap-2">
                  <span className="w-2 h-2 bg-info-500 rounded-full"></span>
                  Cours actifs
                </p>
              </div>
              <div className="text-info-600">
                <i className="fas fa-arrow-right text-2xl group-hover:translate-x-1 transition-transform"></i>
              </div>
            </div>
          </div>
        </Link>

        {/* Card Gérer les élèves - Carte moyenne verticale */}
        <Link
          to={ROUTES.STUDENTS}
          className="bento-card-md group cursor-pointer"
        >
          <div className="relative z-10 h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-gray-600 uppercase tracking-wide">Gérer les élèves</h3>
              <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30 group-hover:scale-110 transition-transform duration-200">
                <i className="fas fa-user-graduate text-white text-xl" />
              </div>
            </div>
            <div className="flex-1 flex flex-col justify-center">
              <p className="text-5xl font-bold text-gray-900 mb-3">{stats.students}</p>
              <p className="text-sm text-gray-500 flex items-center gap-2 mb-4">
                <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                Élèves enregistrés
              </p>
              <div className="flex items-center gap-2 text-primary-600 font-medium">
                <span>Accéder</span>
                <i className="fas fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
              </div>
            </div>
          </div>
        </Link>

        {/* Card Catalogue instruments - Petite carte */}
        <Link
          to={ROUTES.INSTRUMENTS}
          className="bento-card-sm group cursor-pointer"
        >
          <div className="relative z-10 h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-gray-600 uppercase tracking-wide">Instruments</h3>
              <div className="w-12 h-12 bg-gradient-to-br from-accent-400 to-accent-600 rounded-xl flex items-center justify-center shadow-lg shadow-accent-500/30 group-hover:scale-110 transition-transform duration-200">
                <i className="fas fa-music text-white text-xl" />
              </div>
            </div>
            <div className="flex-1 flex flex-col justify-center">
              <p className="text-sm text-gray-500 mb-2">Catalogue complet</p>
              <div className="flex items-center gap-2 text-accent-600 font-medium">
                <span>Voir le répertoire</span>
                <i className="fas fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
              </div>
            </div>
          </div>
        </Link>

        {/* Card Inscriptions - Grande carte */}
        <Link
          to={ROUTES.ENROLLMENTS}
          className="bento-card-lg group cursor-pointer"
        >
          <div className="relative z-10 h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Inscriptions</h3>
                <p className="text-sm text-gray-500">Gérez les inscriptions aux cours</p>
              </div>
              <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/30 group-hover:scale-110 transition-transform duration-200">
                <i className="fas fa-clipboard-list text-white text-2xl" />
              </div>
            </div>
            <div className="flex-1 flex items-end">
              <div className="flex items-center gap-2 text-primary-600 font-medium">
                <span>Gérer les inscriptions</span>
                <i className="fas fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
              </div>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}

