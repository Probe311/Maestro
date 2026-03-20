export interface CardActionButtonProps {
  icon: string;
  onClick: (e: React.MouseEvent) => void;
  label?: string;
  variant?: 'edit' | 'delete' | 'view';
  className?: string;
}

const variantClasses = {
  edit: 'text-gray-400 hover:text-primary-600',
  delete: 'text-gray-400 hover:text-error-600',
  view: 'text-gray-400 hover:text-primary-600',
};

export default function CardActionButton({
  icon,
  onClick,
  label,
  variant = 'edit',
  className = '',
}: CardActionButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`p-2 transition-colors ${variantClasses[variant]} ${className}`}
      title={label}
      aria-label={label}
    >
      <i className={`fas ${icon}`} />
    </button>
  );
}

