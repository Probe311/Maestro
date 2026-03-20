import { ReactNode } from 'react';
import { Button } from '../Button';

export interface ResultsCountProps {
  count: number;
  total?: number;
  singularLabel: string;
  pluralLabel: string;
  onRefresh?: () => void;
  className?: string;
  children?: ReactNode;
}

export default function ResultsCount({
  count,
  total,
  singularLabel,
  pluralLabel,
  onRefresh,
  className = '',
  children,
}: ResultsCountProps) {
  const label = count === 1 ? singularLabel : pluralLabel;
  const totalText = total !== undefined && count !== total ? ` sur ${total}` : '';

  return (
    <div className={`mb-4 flex items-center justify-between ${className}`}>
      <p className="text-gray-600">
        {count} {label}{totalText}
      </p>
      <div className="flex items-center gap-2">
        {children}
        {onRefresh && (
          <Button variant="outline" size="sm" icon="fa-sync" onClick={onRefresh}>
            Actualiser
          </Button>
        )}
      </div>
    </div>
  );
}

