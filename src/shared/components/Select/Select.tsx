import { SelectHTMLAttributes, forwardRef } from 'react';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  fullWidth?: boolean;
  highlighted?: boolean;
  options: Array<{ value: string; label: string }>;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, helperText, required, fullWidth = true, highlighted = false, options, className = '', ...props }, ref) => {
    const hasError = !!error;
    const selectClasses = `
      input-modern px-4 py-3 border-2 rounded-xl transition-all duration-200
      focus:outline-none focus:ring-2 focus:ring-offset-2
      ${hasError 
        ? 'border-error-400 focus:ring-error-500 focus:border-error-500 bg-error-50/50' 
        : 'border-gray-200 focus:border-primary-500 focus:ring-primary-500/20'
      }
      ${props.disabled ? 'bg-gray-50 cursor-not-allowed text-gray-500 border-gray-200' : highlighted ? 'bg-accent-50 border-accent-300' : 'bg-white hover:border-gray-300'}
      ${fullWidth ? 'w-full' : ''}
      ${className}
    `;

    return (
      <div className={fullWidth ? 'w-full' : ''}>
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {label}
            {required && <span className="text-error-500 ml-1">*</span>}
          </label>
        )}
        <select
          ref={ref}
          className={selectClasses}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error && (
          <p className="mt-1 text-sm text-error-600">{error}</p>
        )}
        {helperText && !error && (
          <p className="mt-1 text-sm text-gray-500">{helperText}</p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';

export default Select;

