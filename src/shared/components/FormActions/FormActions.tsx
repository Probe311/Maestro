import { ReactNode } from 'react';
import { Button } from '../Button';

export interface FormActionsProps {
  onCancel: () => void;
  submitLabel?: string;
  cancelLabel?: string;
  submitVariant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  cancelVariant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  submitIcon?: string;
  cancelIcon?: string;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  children?: ReactNode;
}

export default function FormActions({
  onCancel,
  submitLabel = 'Enregistrer',
  cancelLabel = 'Annuler',
  submitVariant = 'primary',
  cancelVariant = 'secondary',
  submitIcon,
  cancelIcon,
  loading = false,
  disabled = false,
  className = '',
  children,
}: FormActionsProps) {
  return (
    <div className={`flex justify-end gap-4 pt-4 border-t ${className}`}>
      {children}
      <Button
        type="button"
        variant={cancelVariant}
        onClick={onCancel}
        icon={cancelIcon}
        disabled={disabled || loading}
      >
        {cancelLabel}
      </Button>
      <Button
        type="submit"
        variant={submitVariant}
        icon={submitIcon}
        loading={loading}
        disabled={disabled}
      >
        {submitLabel}
      </Button>
    </div>
  );
}

