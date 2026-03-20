import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export interface ActionButton {
  icon: string;
  label: string;
  onClick?: (e: React.MouseEvent) => void;
  href?: string;
  variant?: 'primary' | 'danger' | 'info';
  disabled?: boolean;
}

export interface ActionButtonsProps {
  actions: ActionButton[];
  className?: string;
}

const variantClasses = {
  primary: 'text-gray-600 hover:text-primary-600 hover:bg-primary-50',
  danger: 'text-gray-600 hover:text-red-600 hover:bg-red-50',
  info: 'text-gray-600 hover:text-info-600 hover:bg-info-50',
};

export default function ActionButtons({ actions, className = '' }: ActionButtonsProps) {
  return (
    <div className={`flex items-center justify-end gap-2 ${className}`}>
      {actions.map((action, index) => {
        const baseClasses = `p-2 rounded-lg transition-all duration-200 ${variantClasses[action.variant || 'primary']} ${action.disabled ? 'opacity-50 cursor-not-allowed' : ''}`;
        
        if (action.href) {
          return (
            <Link
              key={index}
              to={action.href}
              onClick={(e) => {
                e.stopPropagation();
                action.onClick?.(e);
              }}
              className={baseClasses}
              title={action.label}
            >
              <i className={`fas ${action.icon}`} />
            </Link>
          );
        }

        return (
          <button
            key={index}
            onClick={(e) => {
              e.stopPropagation();
              action.onClick?.(e);
            }}
            className={baseClasses}
            title={action.label}
            disabled={action.disabled}
          >
            <i className={`fas ${action.icon}`} />
          </button>
        );
      })}
    </div>
  );
}

