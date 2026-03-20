import { InputHTMLAttributes, forwardRef } from 'react';
import { Input } from '../Input';

export interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange'> {
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  fullWidth?: boolean;
  highlighted?: boolean;
  value: number | string;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  ({ value, onChange, min, max, step, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      if (newValue === '') {
        onChange(0);
      } else {
        const numValue = step && step < 1 ? parseFloat(newValue) : parseFloat(newValue);
        if (!isNaN(numValue)) {
          // Appliquer les contraintes min/max
          let constrainedValue = numValue;
          if (min !== undefined && constrainedValue < min) constrainedValue = min;
          if (max !== undefined && constrainedValue > max) constrainedValue = max;
          onChange(constrainedValue);
        } else {
          // Si la valeur n'est pas un nombre valide, on garde la valeur actuelle
          onChange(typeof value === 'number' ? value : 0);
        }
      }
    };

    return (
      <Input
        ref={ref}
        type="number"
        value={value}
        onChange={handleChange as (e: React.ChangeEvent<HTMLInputElement>) => void}
        min={min}
        max={max}
        step={step}
        {...props}
      />
    );
  }
);

NumberInput.displayName = 'NumberInput';

export default NumberInput;

