import { ReactNode } from 'react';

export interface FilterBarProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'card';
}

const variantClasses = {
  default: 'bg-white rounded-lg shadow p-4',
  card: 'card p-5',
};

export default function FilterBar({
  children,
  className = '',
  variant = 'default',
}: FilterBarProps) {
  return (
    <div className={`${variantClasses[variant]} mb-6 ${className}`}>
      {children}
    </div>
  );
}

