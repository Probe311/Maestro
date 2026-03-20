import { ReactNode } from 'react';

export interface BadgeProps {
  children: ReactNode;
  variant?: 'primary' | 'success' | 'warning' | 'error' | 'info' | 'gray';
  size?: 'sm' | 'md';
  className?: string;
}

const variantClasses = {
  primary: 'bg-primary-50 text-primary-700 border border-primary-200 shadow-sm shadow-primary-500/10',
  success: 'bg-success-50 text-success-700 border border-success-200 shadow-sm shadow-success-500/10',
  warning: 'bg-warning-50 text-warning-700 border border-warning-200 shadow-sm shadow-warning-500/10',
  error: 'bg-error-50 text-error-700 border border-error-200 shadow-sm shadow-error-500/10',
  info: 'bg-info-50 text-info-700 border border-info-200 shadow-sm shadow-info-500/10',
  gray: 'bg-gray-50 text-gray-700 border border-gray-200 shadow-sm',
};

const sizeClasses = {
  sm: 'text-xs px-2.5 py-1 font-medium',
  md: 'text-sm px-3 py-1.5 font-semibold',
};

export default function Badge({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
}: BadgeProps) {
  const baseClasses = 'inline-flex items-center rounded-full transition-all duration-200';
  const variantClass = variantClasses[variant];
  const sizeClass = sizeClasses[size];

  return (
    <span className={`${baseClasses} ${variantClass} ${sizeClass} ${className}`}>
      {children}
    </span>
  );
}

