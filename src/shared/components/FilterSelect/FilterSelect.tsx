import { SelectHTMLAttributes, forwardRef } from 'react';
import { Select } from '../Select';

export interface FilterSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'options' | 'value' | 'onChange'> {
  options: Array<{ value: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

const FilterSelect = forwardRef<HTMLSelectElement, FilterSelectProps>(
  ({ options, value, onChange, placeholder, className = '', ...props }, ref) => {
    return (
      <Select
        ref={ref}
        options={options}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={className}
        {...props}
      />
    );
  }
);

FilterSelect.displayName = 'FilterSelect';

export default FilterSelect;

