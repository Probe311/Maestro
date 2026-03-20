import { ReactNode } from 'react';

export interface StatItemProps {
  label: string;
  value: ReactNode;
  icon?: string;
  className?: string;
}

export default function StatItem({
  label,
  value,
  icon,
  className = '',
}: StatItemProps) {
  return (
    <div className={className}>
      <div className="text-sm text-gray-600 mb-1">{label}</div>
      <div className="flex items-center gap-2">
        {icon && <i className={`fas ${icon} text-primary-500`} />}
        <div className="text-2xl font-bold text-primary-600">{value}</div>
      </div>
    </div>
  );
}

