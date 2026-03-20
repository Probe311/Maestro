import { ReactNode } from 'react';
import { Scrollbar } from '../Scrollbar';

export interface Tab {
  id: string;
  label: string;
  icon?: string;
  content: ReactNode;
}

export interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
}

export default function Tabs({ tabs, activeTab, onChange, className = '' }: TabsProps) {
  return (
    <div className={className}>
      {/* Navigation des onglets - Style moderne sans fond blanc */}
      <div className="border-b border-gray-200/60 mb-6 pb-1">
        <Scrollbar direction="horizontal">
          <div className="flex items-end gap-1">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange(tab.id);
                  }}
                  className={`
                    group relative px-5 py-3 text-sm font-medium transition-all duration-200 whitespace-nowrap
                    flex items-center gap-2 rounded-t-xl
                    ${isActive
                      ? 'text-primary-700 font-semibold'
                      : 'text-gray-600 hover:text-gray-900'
                    }
                  `}
                >
                  {/* Fond avec gradient pour l'onglet actif */}
                  {isActive && (
                    <div className="absolute inset-0 bg-gradient-to-b from-primary-50 to-transparent rounded-t-xl border-t border-l border-r border-primary-200/50 shadow-sm shadow-primary-500/5" />
                  )}
                  
                  {/* Contenu avec z-index pour être au-dessus du fond */}
                  <div className="relative z-10 flex items-center gap-2">
                    {tab.icon && (
                      <i 
                        className={`fas ${tab.icon} transition-colors duration-200 ${
                          isActive 
                            ? 'text-primary-600' 
                            : 'text-gray-500 group-hover:text-primary-500'
                        }`}
                      />
                    )}
                    <span>{tab.label}</span>
                  </div>
                  
                  {/* Indicateur actif en bas - Barre colorée */}
                  {isActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 via-primary-600 to-primary-500 rounded-t-full shadow-sm shadow-primary-500/20" />
                  )}
                  
                  {/* Effet hover pour les onglets inactifs */}
                  {!isActive && (
                    <div className="absolute inset-0 rounded-t-xl transition-all duration-200 bg-gray-50/50 opacity-0 group-hover:opacity-100" />
                  )}
                </button>
              );
            })}
          </div>
        </Scrollbar>
      </div>

      {/* Contenu de l'onglet actif */}
      <div className="animate-fade-in">
        {tabs.find((tab) => tab.id === activeTab)?.content}
      </div>
    </div>
  );
}

