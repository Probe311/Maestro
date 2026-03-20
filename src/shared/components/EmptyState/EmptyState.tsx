import { ReactNode } from 'react';
import { Button } from '../Button';

export interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: string;
  };
  children?: ReactNode;
  className?: string;
  variant?: 'default' | 'card';
}

export default function EmptyState({
  icon = 'fa-inbox',
  title,
  description,
  action,
  children,
  className = '',
  variant = 'default',
}: EmptyStateProps) {
  const content = (
    <>
      <div className="mb-4">
        {variant === 'card' ? (
          <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto">
            <i className={`fas ${icon} text-gray-400 text-3xl`} />
          </div>
        ) : (
          <i className={`fas ${icon} text-gray-300 text-6xl`} />
        )}
      </div>
      <h3 className={`${variant === 'card' ? 'text-gray-700' : 'text-gray-900'} text-lg font-semibold mb-2`}>
        {title}
      </h3>
      {description && (
        <p className={`${variant === 'card' ? 'text-gray-500' : 'text-gray-600'} text-sm mb-6 ${variant === 'default' ? 'max-w-md' : ''}`}>
          {description}
        </p>
      )}
      {action && (
        <Button
          variant="primary"
          icon={action.icon}
          onClick={action.onClick}
        >
          {action.label}
        </Button>
      )}
      {children}
    </>
  );

  if (variant === 'card') {
    return (
      <div className={`card p-12 text-center ${className}`}>
        {content}
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center justify-center py-12 px-4 text-center ${className}`}>
      {content}
    </div>
  );
}

