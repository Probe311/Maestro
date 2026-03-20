import { ReactNode } from 'react';

export interface AvatarProps {
  src?: string;
  alt?: string;
  fallbackIcon?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'circle' | 'square' | 'rounded';
  className?: string;
  children?: ReactNode;
}

const sizeClasses = {
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24',
};

const iconSizeClasses = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-2xl',
  xl: 'text-5xl',
};

const shapeClasses = {
  circle: 'rounded-full',
  square: 'rounded-none',
  rounded: 'rounded-xl',
};

export default function Avatar({
  src,
  alt,
  fallbackIcon = 'fa-user',
  size = 'md',
  shape = 'circle',
  className = '',
  children,
}: AvatarProps) {
  const sizeClass = sizeClasses[size];
  const iconSizeClass = iconSizeClasses[size];
  const shapeClass = shapeClasses[shape];

  return (
    <div className={`${sizeClass} ${shapeClass} bg-primary-100 flex items-center justify-center overflow-hidden ${className}`}>
      {src ? (
        <img
          src={src}
          alt={alt || ''}
          className={`${sizeClass} ${shapeClass} object-cover`}
        />
      ) : (
        <i className={`fas ${fallbackIcon} text-primary-600 ${iconSizeClass}`} />
      )}
      {children}
    </div>
  );
}

