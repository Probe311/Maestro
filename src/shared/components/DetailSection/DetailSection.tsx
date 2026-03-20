import { ReactNode } from 'react';
import { CardContainer } from '../CardContainer';

export interface DetailSectionProps {
  title: string;
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export default function DetailSection({
  title,
  children,
  className = '',
  padding = 'md',
}: DetailSectionProps) {
  return (
    <CardContainer padding={padding} className={className}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      {children}
    </CardContainer>
  );
}

