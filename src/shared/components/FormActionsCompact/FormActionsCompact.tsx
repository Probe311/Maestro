import { Button } from '../Button';

export interface FormActionsCompactProps {
  onCancel: () => void;
  onSubmit: () => void;
  submitLabel?: string;
  cancelLabel?: string;
  submitVariant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  cancelVariant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  submitIcon?: string;
  cancelIcon?: string;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

export default function FormActionsCompact({
  onCancel,
  onSubmit,
  submitLabel = 'Enregistrer',
  cancelLabel = 'Annuler',
  submitVariant = 'primary',
  cancelVariant = 'secondary',
  submitIcon,
  cancelIcon,
  loading = false,
  disabled = false,
  className = '',
}: FormActionsCompactProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <Button
        type="button"
        variant={cancelVariant}
        onClick={onCancel}
        icon={cancelIcon}
        disabled={disabled || loading}
        size="sm"
      >
        {cancelLabel}
      </Button>
      <Button
        type="button"
        variant={submitVariant}
        onClick={onSubmit}
        icon={submitIcon}
        loading={loading}
        disabled={disabled}
        size="sm"
      >
        {submitLabel}
      </Button>
    </div>
  );
}

