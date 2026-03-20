import { ReactNode, HTMLAttributes } from 'react';

export interface ScrollbarProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  direction?: 'vertical' | 'horizontal' | 'both';
  className?: string;
}

export default function Scrollbar({
  children,
  direction = 'vertical',
  className = '',
  ...props
}: ScrollbarProps) {
  const directionClasses = {
    vertical: 'overflow-y-auto',
    horizontal: 'overflow-x-auto',
    both: 'overflow-auto',
  };

  return (
    <div
      className={`scrollbar-thin ${directionClasses[direction]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

