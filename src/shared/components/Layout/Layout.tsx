import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

export interface LayoutProps {
  children: ReactNode;
  user?: {
    firstName: string;
    lastName: string;
    role: string;
  };
}

const navigationItems = [
  { path: ROUTES.PORTAL_HOME, label: 'Accueil', icon: 'fa-home' },
  { path: ROUTES.PORTAL_FAMILY, label: 'Famille', icon: 'fa-users' },
  { path: ROUTES.PORTAL_STUDENTS, label: 'Elèves', icon: 'fa-user-graduate' },
  { path: ROUTES.PORTAL_BILLING, label: 'Facturation', icon: 'fa-file-invoice' },
  { path: ROUTES.PORTAL_ACCESSIBILITY, label: 'Accessibilité', icon: 'fa-universal-access' },
  { path: ROUTES.PORTAL_PASSWORD, label: 'Mot de passe', icon: 'fa-key' },
];

export default function Layout({ children, user }: LayoutProps) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header avec logo et bannière bleue */}
      <header className="bg-gradient-to-r from-info-600 to-info-700 text-white">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                <span className="text-info-600 font-bold text-xl">M</span>
              </div>
              <div>
                <h1 className="text-xl font-bold">iMUSE</h1>
              </div>
            </div>
            <div className="text-center flex-1">
              <p className="text-sm font-medium">Portail pour les usagers</p>
              <p className="text-xs opacity-90">Conservatoire</p>
            </div>
            <div className="w-12"></div>
          </div>
        </div>
      </header>

      {/* Navigation principale */}
      <nav className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-1">
            {navigationItems.map((item) => {
              const basePath = (item as any).basePath || item.path;
              const isActive = location.pathname === item.path || 
                location.pathname.startsWith(basePath);
              return (
                <Link
                  key={item.path}
                  to={basePath}
                  className={`
                    px-4 py-3 text-sm font-medium transition-colors relative
                    ${isActive 
                      ? 'text-info-600 border-b-2 border-info-600' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }
                  `}
                >
                  <i className={`fas ${item.icon} mr-2`} />
                  {item.label}
                </Link>
              );
            })}
            <Link
              to={ROUTES.LOGIN}
              className="ml-auto px-4 py-3 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
            >
              <i className="fas fa-sign-out-alt mr-2" />
              Déconnexion
            </Link>
          </div>
        </div>
      </nav>

      {/* Informations utilisateur */}
      {user && (
        <div className="bg-gray-100 border-b border-gray-200">
          <div className="container mx-auto px-4 py-2">
            <p className="text-sm text-gray-700 text-center">
              Connecté en tant que {user.firstName} {user.lastName}
            </p>
          </div>
        </div>
      )}

      {/* Contenu principal */}
      <main className="flex-1 container mx-auto px-4 py-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-auto">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="text-sm">
              <p>SAIGA Informatique</p>
            </div>
            <div className="flex-1 text-center">
              <div className="bg-gray-700 rounded px-4 py-2 mb-2 flex items-center justify-between">
                <p className="text-xs">
                  Ce site utilise des cookies pour vous offrir le meilleur service. 
                  En poursuivant votre navigation, vous acceptez l'utilisation des cookies.
                </p>
                <button className="ml-4 text-gray-400 hover:text-white transition-colors">
                  <i className="fas fa-times" />
                </button>
              </div>
              <a href="#" className="text-xs text-gray-400 hover:text-white transition-colors">
                Mentions légales
              </a>
            </div>
            <div className="text-sm text-gray-400">
              Extranet iMuse v3.6.3.1
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

