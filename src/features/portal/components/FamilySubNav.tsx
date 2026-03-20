import { Link, useLocation } from 'react-router-dom';
import { ROUTES } from '../../../shared/constants/routes';

const subNavItems = [
  { key: 'identite', label: 'Identité', path: ROUTES.PORTAL_FAMILY_IDENTITY },
  { key: 'documents', label: 'Mes Documents', path: ROUTES.PORTAL_FAMILY_DOCUMENTS },
];

export default function FamilySubNav() {
  const location = useLocation();

  return (
    <div className="bg-white border-b border-gray-200 mb-6">
      <div className="flex items-center gap-2 overflow-x-auto">
        {subNavItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.key}
              to={item.path}
              className={`
                px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap
                ${active
                  ? 'text-info-600 border-b-2 border-info-600 bg-info-50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }
              `}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

