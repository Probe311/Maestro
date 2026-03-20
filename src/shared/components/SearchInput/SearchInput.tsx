import { InputHTMLAttributes, forwardRef } from 'react';

export interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'className'> {
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  icon?: string;
  iconPosition?: 'left' | 'right';
  className?: string;
  fullWidth?: boolean;
}

const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  ({ placeholder = 'Rechercher...', value, onChange, icon = 'fa-search', iconPosition = 'left', className = '', fullWidth = true, ...props }, ref) => {
    const iconElement = (
      <i className={`fas ${icon} absolute ${iconPosition === 'left' ? 'left-3' : 'right-3'} top-1/2 transform -translate-y-1/2 text-gray-400`} />
    );

    const paddingClass = iconPosition === 'left' ? 'pl-10' : iconPosition === 'right' ? 'pr-10' : '';

    return (
      <div className={`relative ${fullWidth ? 'w-full min-w-[200px]' : ''} ${className}`}>
        {iconPosition === 'left' && iconElement}
        <input
          ref={ref}
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`input-modern w-full ${paddingClass} pr-4 py-3 border-2 border-gray-200 rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white hover:border-gray-300`}
          {...props}
        />
        {iconPosition === 'right' && iconElement}
      </div>
    );
  }
);

SearchInput.displayName = 'SearchInput';

export default SearchInput;

