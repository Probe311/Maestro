import { ReactNode } from 'react';

export interface InfoItemProps {
  label: string;
  value: ReactNode;
  icon?: string;
  className?: string;
}

export default function InfoItem({
  label,
  value,
  icon,
  className = '',
}: InfoItemProps) {
  return (
    <div className={className}>
      <div className="text-sm text-gray-600 mb-1">{label}</div>
      <div className="flex items-center gap-2">
        {icon && <i className={`fas ${icon} text-primary-500`} />}
        <span className="font-medium">{value}</span>
      </div>
    </div>
  );
}

