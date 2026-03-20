import { ReactNode, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { ROUTES } from '../../constants/routes';
import { UserRole } from '../../constants/roles';
import { ROLE_LABELS } from '../../constants/roles';

export interface DashboardLayoutProps {
  children: ReactNode;
}

interface NavItem {
  label: string;
  path: string;
  icon: string;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    path: ROUTES.HOME,
    icon: 'fa-home',
    roles: [UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR, UserRole.TEACHER, UserRole.STUDENT, UserRole.PARENT],
  },
  {
    label: 'Élèves',
    path: ROUTES.STUDENTS,
    icon: 'fa-user-graduate',
    roles: [UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR, UserRole.TEACHER],
  },
  {
    label: 'Professeurs',
    path: ROUTES.TEACHERS,
    icon: 'fa-chalkboard-teacher',
    roles: [UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR],
  },
  {
    label: 'Planning',
    path: ROUTES.PLANNING,
    icon: 'fa-calendar',
    roles: [UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR, UserRole.TEACHER, UserRole.STUDENT, UserRole.PARENT],
  },
  {
    label: 'Instruments',
    path: ROUTES.INSTRUMENTS,
    icon: 'fa-music',
    roles: [UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR, UserRole.TEACHER],
  },
  {
    label: 'Salles',
    path: ROUTES.ROOMS,
    icon: 'fa-door-open',
    roles: [UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR],
  },
  {
    label: 'Documents',
    path: ROUTES.DOCUMENTS,
    icon: 'fa-file',
    roles: [UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR, UserRole.TEACHER],
  },
  {
    label: 'Inscriptions',
    path: ROUTES.ENROLLMENTS,
    icon: 'fa-clipboard-list',
    roles: [UserRole.ADMIN, UserRole.SECRETARY, UserRole.DIRECTOR],
  },
];

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

  const filteredNavItems = navItems.filter((item) =>
    user && item.roles.includes(user.role)
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Header fixe */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-200/50 shadow-sm h-16">
        <div className="flex items-center justify-between px-4 py-3 md:px-6 lg:px-8 h-full">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all duration-200"
              aria-label="Toggle sidebar"
            >
              <i className="fas fa-bars text-xl" />
            </button>
            <Link to={ROUTES.HOME} className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-md group-hover:shadow-lg transition-all duration-200 group-hover:scale-105">
                <i className="fas fa-music text-white text-lg" />
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent">
                Maestro
              </h1>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <>
                <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white font-semibold text-sm shadow-sm">
                    {user.firstName[0]}{user.lastName[0]}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-900">{user.firstName} {user.lastName}</span>
                    <span className="text-xs text-primary-600 font-medium">{ROLE_LABELS[user.role]}</span>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all duration-200 group"
                  title="Déconnexion"
                >
                  <i className="fas fa-sign-out-alt text-lg group-hover:scale-110 transition-transform" />
                  <span className="hidden md:inline ml-2 text-sm font-medium">Déconnexion</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="flex pt-16">
        {/* Sidebar fixe - pleine hauteur */}
        <aside
          className={`
            fixed top-16 bottom-0 left-0 z-40 w-72 bg-white/95 backdrop-blur-lg border-r border-gray-200/50 shadow-xl
            transform transition-transform duration-300 ease-in-out
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
            md:translate-x-0
            flex flex-col
          `}
        >
          {/* Navigation principale - scrollable */}
          <nav className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-1">
            {filteredNavItems.map((item) => {
              const isActive = location.pathname === item.path || 
                (item.path !== ROUTES.HOME && location.pathname.startsWith(item.path));
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    sidebar-item group relative
                    ${isActive 
                      ? 'active bg-gradient-to-r from-primary-50 to-primary-50/50 text-primary-700 shadow-sm' 
                      : 'text-gray-700 hover:bg-gray-50'
                    }
                  `}
                >
                  <div className={`
                    w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200
                    ${isActive 
                      ? 'bg-primary-100 text-primary-600 shadow-sm' 
                      : 'bg-gray-100 text-gray-600 group-hover:bg-primary-50 group-hover:text-primary-600'
                    }
                  `}>
                    <i className={`fas ${item.icon} text-base`} />
                  </div>
                  <span className={`font-medium ${isActive ? 'text-primary-700' : 'text-gray-700'}`}>
                    {item.label}
                  </span>
                  {isActive && (
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-primary-600 rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Section Administration fixée en bas */}
          {user && (user.role === UserRole.ADMIN || user.role === UserRole.SUPERADMIN) && (
            <div className="border-t border-gray-200/50 p-4 bg-gray-50/50">
              <Link
                to={ROUTES.ADMIN}
                onClick={() => setSidebarOpen(false)}
                className={`
                  sidebar-item group relative
                  ${location.pathname === ROUTES.ADMIN || location.pathname.startsWith(ROUTES.ADMIN)
                    ? 'active bg-gradient-to-r from-error-50 to-error-50/50 text-error-700 shadow-sm' 
                    : 'text-gray-700 hover:bg-gray-50'
                  }
                `}
              >
                <div className={`
                  w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200
                  ${location.pathname === ROUTES.ADMIN || location.pathname.startsWith(ROUTES.ADMIN)
                    ? 'bg-error-100 text-error-600 shadow-sm' 
                    : 'bg-gray-100 text-gray-600 group-hover:bg-error-50 group-hover:text-error-600'
                  }
                `}>
                  <i className="fas fa-shield-alt text-base" />
                </div>
                <span className={`font-medium ${location.pathname === ROUTES.ADMIN || location.pathname.startsWith(ROUTES.ADMIN) ? 'text-error-700' : 'text-gray-700'}`}>
                  Administration
                </span>
                {(location.pathname === ROUTES.ADMIN || location.pathname.startsWith(ROUTES.ADMIN)) && (
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-error-600 rounded-full" />
                )}
              </Link>
            </div>
          )}
        </aside>

        {/* Overlay pour mobile avec animation */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 md:hidden animate-fade-in"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main content avec padding pour compenser sidebar fixe */}
        <main className="flex-1 min-w-0 p-4 md:p-6 lg:p-8 xl:p-10 md:ml-72">
          <div className="max-w-7xl mx-auto animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

