export interface AvailabilityBarProps {
  current: number;
  total: number;
  showLabel?: boolean;
  showCount?: boolean;
  label?: string;
  className?: string;
}

export default function AvailabilityBar({
  current,
  total,
  showLabel = true,
  showCount = true,
  label = 'Disponibilité',
  className = '',
}: AvailabilityBarProps) {
  const percentage = total > 0 ? Math.round((current / total) * 100) : 0;

  const getColorClass = () => {
    if (percentage >= 50) return 'bg-success-500';
    if (percentage >= 25) return 'bg-warning-500';
    return 'bg-error-500';
  };

  return (
    <div className={className}>
      {(showLabel || showCount) && (
        <div className="flex items-center justify-between text-sm mb-2">
          {showLabel && <span className="text-gray-600">{label}</span>}
          {showCount && (
            <span className="font-semibold text-gray-900">
              {current} / {total}
            </span>
          )}
        </div>
      )}
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-300 ${getColorClass()}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

