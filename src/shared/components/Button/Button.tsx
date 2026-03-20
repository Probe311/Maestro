import { ButtonHTMLAttributes, ReactNode } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: string;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
}

const variantClasses = {
  primary: 'bg-gradient-to-r from-primary-500 via-primary-600 to-primary-600 hover:from-primary-600 hover:via-primary-700 hover:to-primary-700 text-white shadow-md hover:shadow-lg shadow-primary-500/30 hover:shadow-primary-500/40',
  secondary: 'bg-white hover:bg-gray-50 text-gray-700 border-2 border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-md',
  outline: 'border-2 border-primary-500 text-primary-600 hover:bg-primary-50 hover:border-primary-600 bg-white shadow-sm hover:shadow-md hover:shadow-primary-500/20',
  ghost: 'text-primary-600 hover:bg-primary-50 hover:text-primary-700 bg-transparent',
  danger: 'bg-gradient-to-r from-error-500 via-error-600 to-error-600 hover:from-error-600 hover:via-error-700 hover:to-error-700 text-white shadow-md hover:shadow-lg shadow-error-500/30 hover:shadow-error-500/40',
};

const sizeClasses = {
  sm: 'h-9 px-4 text-sm font-medium',
  md: 'h-11 px-6 text-base font-semibold',
  lg: 'h-13 px-8 text-lg font-semibold',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  loading = false,
  fullWidth = false,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const baseClasses = 'btn-modern inline-flex items-center justify-center rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-md disabled:hover:scale-100';
  const variantClass = variantClasses[variant];
  const sizeClass = sizeClasses[size];
  const widthClass = fullWidth ? 'w-full' : '';
  const disabledClass = (disabled || loading) ? 'opacity-50 cursor-not-allowed' : '';

  const iconElement = icon && (
    <i className={`fas ${icon} ${iconPosition === 'left' ? 'mr-2' : 'ml-2'} transition-transform duration-200 ${!disabled && !loading ? 'group-hover:scale-110' : ''}`} />
  );

  return (
    <button
      className={`group ${baseClasses} ${variantClass} ${sizeClass} ${widthClass} ${disabledClass} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <i className="fas fa-spinner fa-spin mr-2" />
          Chargement...
        </>
      ) : (
        <>
          {iconPosition === 'left' && iconElement}
          <span className="relative z-10">{children}</span>
          {iconPosition === 'right' && iconElement}
        </>
      )}
    </button>
  );
}

