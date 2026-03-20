export type ViewMode = 'grid' | 'list' | 'table';

export interface ViewModeOption {
  value: ViewMode;
  label: string;
  icon: string;
}

export interface ViewModeToggleProps {
  value: ViewMode;
  onChange: (mode: ViewMode) => void;
  options?: ViewModeOption[];
  className?: string;
  size?: 'sm' | 'md';
}

const defaultOptions: ViewModeOption[] = [
  { value: 'grid', label: 'Grille', icon: 'fa-th' },
  { value: 'list', label: 'Liste', icon: 'fa-list' },
];

export default function ViewModeToggle({
  value,
  onChange,
  options = defaultOptions,
  className = '',
  size = 'md',
}: ViewModeToggleProps) {
  const sizeClasses = {
    sm: 'w-9 h-9 text-sm',
    md: 'w-10 h-10 text-base',
  };

  return (
    <div className={`flex gap-2 ml-auto ${className}`}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={`${sizeClasses[size]} flex items-center justify-center rounded-lg font-medium transition-all duration-200 ${
            value === option.value
              ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-md shadow-primary-500/30'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-transparent'
          }`}
          title={option.label}
        >
          <i className={`fas ${option.icon}`} />
        </button>
      ))}
    </div>
  );
}

