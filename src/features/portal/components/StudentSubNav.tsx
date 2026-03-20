import { Link, useLocation } from 'react-router-dom';

interface StudentSubNavProps {
  studentId: string;
}

const subNavItems = [
  { key: 'identite', label: 'Identité', icon: 'fa-user' },
  { key: 'cours', label: 'Cours', icon: 'fa-book' },
  { key: 'historique', label: 'Historique', icon: 'fa-history' },
  { key: 'repertoire', label: 'Répertoire', icon: 'fa-music' },
  { key: 'documents', label: 'Mes Documents', icon: 'fa-file' },
];

export default function StudentSubNav({ studentId }: StudentSubNavProps) {
  const location = useLocation();

  const getPath = (key: string) => {
    const basePath = `/portal/eleves/${studentId}`;
    if (key === 'identite') return `${basePath}/identite`;
    return `${basePath}/${key}`;
  };

  const isActive = (key: string) => {
    const path = getPath(key);
    return location.pathname === path || 
      (key === 'identite' && location.pathname === `/portal/eleves/${studentId}`);
  };

  return (
    <div className="bg-white border-b border-gray-200 mb-6">
      <div className="flex items-center gap-2 overflow-x-auto">
        {subNavItems.map((item) => {
          const active = isActive(item.key);
          return (
            <Link
              key={item.key}
              to={getPath(item.key)}
              className={`
                px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap
                ${active
                  ? 'text-info-600 border-b-2 border-info-600 bg-info-50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }
              `}
            >
              <i className={`fas ${item.icon} mr-2`} />
              {item.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

