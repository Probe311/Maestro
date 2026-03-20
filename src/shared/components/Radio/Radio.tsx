import { InputHTMLAttributes, forwardRef } from 'react';

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  error?: string;
  name: string;
}

const Radio = forwardRef<HTMLInputElement, RadioProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          ref={ref}
          type="radio"
          className={`
            w-4 h-4 text-primary-600 border-gray-300
            focus:ring-primary-500 focus:ring-2
            ${error ? 'border-error-500' : ''}
            ${className}
          `}
          {...props}
        />
        <span className={`text-sm ${error ? 'text-error-600' : 'text-gray-700'}`}>
          {label}
        </span>
      </label>
    );
  }
);

Radio.displayName = 'Radio';

export default Radio;

