import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../Button';

export interface PageHeaderWithBackProps {
  title: string;
  subtitle?: string;
  backTo: string;
  backLabel?: string;
  actions?: ReactNode;
  className?: string;
}

export default function PageHeaderWithBack({
  title,
  subtitle,
  backTo,
  backLabel = 'Retour',
  actions,
  className = '',
}: PageHeaderWithBackProps) {
  return (
    <div className={`flex items-center justify-between mb-6 ${className}`}>
      <div className="flex items-center gap-4">
        <Link to={backTo}>
          <Button variant="ghost" icon="fa-arrow-left" size="sm">
            {backLabel}
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
          {subtitle && <p className="text-gray-600 mt-1">{subtitle}</p>}
        </div>
      </div>
      {actions && (
        <div className="flex items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}

