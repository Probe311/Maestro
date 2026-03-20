import { ReactNode } from 'react';

export interface FormGroupProps {
  children: ReactNode;
  title?: string;
  description?: string;
  className?: string;
  columns?: 1 | 2 | 3 | 4;
}

const columnClasses = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
};

export default function FormGroup({
  children,
  title,
  description,
  className = '',
  columns = 1,
}: FormGroupProps) {
  return (
    <div className={className}>
      {(title || description) && (
        <div className="mb-4">
          {title && (
            <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
          )}
          {description && (
            <p className="text-sm text-gray-600">{description}</p>
          )}
        </div>
      )}
      <div className={`grid ${columnClasses[columns]} gap-4`}>
        {children}
      </div>
    </div>
  );
}

