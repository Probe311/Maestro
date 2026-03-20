export interface ProgressBarProps {
  value: number; // 0-100
  max?: number;
  label?: string;
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

const sizeClasses = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-3',
};

const colorClasses = {
  primary: 'bg-primary-500',
  success: 'bg-success-500',
  warning: 'bg-warning-500',
  danger: 'bg-error-500',
  info: 'bg-info-500',
};

export default function ProgressBar({
  value,
  max = 100,
  label,
  showValue = false,
  size = 'md',
  color = 'primary',
  className = '',
}: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const sizeClass = sizeClasses[size];
  const colorClass = colorClasses[color];

  // Auto-detect color based on percentage if color is primary
  let finalColorClass = colorClass;
  if (color === 'primary') {
    if (percentage >= 50) {
      finalColorClass = 'bg-success-500';
    } else if (percentage >= 25) {
      finalColorClass = 'bg-warning-500';
    } else {
      finalColorClass = 'bg-error-500';
    }
  }

  return (
    <div className={className}>
      {(label || showValue) && (
        <div className="flex items-center justify-between text-sm mb-2">
          {label && <span className="text-gray-600">{label}</span>}
          {showValue && (
            <span className="font-semibold text-gray-900">
              {value} / {max}
            </span>
          )}
        </div>
      )}
      <div className={`w-full bg-gray-200 rounded-full ${sizeClass}`}>
        <div
          className={`${sizeClass} rounded-full transition-all duration-300 ${finalColorClass}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showValue && !label && (
        <div className="flex items-center justify-between text-sm mt-2">
          <span className="text-gray-600">Taux</span>
          <span className="font-semibold">{Math.round(percentage)}%</span>
        </div>
      )}
    </div>
  );
}

