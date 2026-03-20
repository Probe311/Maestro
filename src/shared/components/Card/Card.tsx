import { ReactNode } from 'react';

export interface CardProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  headerActions?: ReactNode;
  footer?: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export default function Card({
  children,
  title,
  subtitle,
  headerActions,
  footer,
  className = '',
  hover = false,
  onClick,
}: CardProps) {
  const baseClasses = hover ? 'card-hover' : 'card';
  const clickClasses = onClick ? 'cursor-pointer' : '';

  return (
    <div
      className={`${baseClasses} ${clickClasses} ${className}`}
      onClick={onClick}
    >
      {(title || subtitle || headerActions) && (
        <div className="px-6 py-5 border-b border-gray-200/50 flex items-center justify-between bg-gradient-to-r from-white to-gray-50/50 rounded-t-xl">
          <div>
            {title && (
              <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            )}
            {subtitle && (
              <p className="text-sm text-gray-600 mt-1.5">{subtitle}</p>
            )}
          </div>
          {headerActions && (
            <div className="flex items-center gap-2">{headerActions}</div>
          )}
        </div>
      )}
      <div className="px-6 py-5">{children}</div>
      {footer && (
        <div className="px-6 py-4 border-t border-gray-200/50 bg-gradient-to-b from-gray-50/50 to-white rounded-b-xl">
          {footer}
        </div>
      )}
    </div>
  );
}

