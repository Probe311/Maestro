import { useState, useRef, useEffect, ReactNode } from 'react';
import { Scrollbar } from '../Scrollbar';

export interface DropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface DropdownProps {
  options: DropdownOption[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string | ReactNode;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
  searchable?: boolean;
  maxHeight?: string;
}

export default function Dropdown({
  options,
  value,
  onChange,
  placeholder = 'Sélectionner...',
  label,
  error,
  helperText,
  disabled = false,
  fullWidth = true,
  className = '',
  searchable = false,
  maxHeight = '300px',
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const hasError = !!error;

  // Filtrer les options selon la recherche
  const filteredOptions = searchable
    ? options.filter((option) =>
        option.label.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : options;

  // Trouver l'option sélectionnée
  const selectedOption = options.find((opt) => opt.value === value);

  // Fermer le dropdown quand on clique en dehors
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearchQuery('');
        setHighlightedIndex(-1);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Gérer la navigation au clavier
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setSearchQuery('');
        setHighlightedIndex(-1);
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIndex((prev) => {
          const next = prev < filteredOptions.length - 1 ? prev + 1 : prev;
          // Scroll vers l'élément mis en surbrillance
          if (listRef.current && next >= 0) {
            const element = listRef.current.children[next] as HTMLElement;
            if (element) {
              element.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
          }
          return next;
        });
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIndex((prev) => {
          const next = prev > 0 ? prev - 1 : 0;
          // Scroll vers l'élément mis en surbrillance
          if (listRef.current && next >= 0) {
            const element = listRef.current.children[next] as HTMLElement;
            if (element) {
              element.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
          }
          return next;
        });
        return;
      }

      if (e.key === 'Enter' && highlightedIndex >= 0) {
        e.preventDefault();
        const option = filteredOptions[highlightedIndex];
        if (option && !option.disabled) {
          handleSelect(option.value);
        }
        return;
      }

      // Recherche au clavier
      if (searchable && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
        setSearchQuery((prev) => prev + e.key);
        setHighlightedIndex(0);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, filteredOptions, highlightedIndex, searchable]);

  // Focus sur l'input de recherche quand le dropdown s'ouvre
  useEffect(() => {
    if (isOpen && searchable && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen, searchable]);

  // Réinitialiser l'index mis en surbrillance quand les options changent
  useEffect(() => {
    if (filteredOptions.length > 0) {
      const currentIndex = filteredOptions.findIndex(
        (opt) => opt.value === value
      );
      setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
    }
  }, [filteredOptions, value]);

  const handleToggle = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
      if (!isOpen) {
        setSearchQuery('');
      }
    }
  };

  const handleSelect = (selectedValue: string) => {
    onChange(selectedValue);
    setIsOpen(false);
    setSearchQuery('');
    setHighlightedIndex(-1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setHighlightedIndex(0);
  };

  const displayValue = selectedOption ? selectedOption.label : placeholder;

  const containerClasses = `
    ${fullWidth ? 'w-full' : ''}
    ${className}
  `;

  const triggerClasses = `
    input-modern px-4 py-3 border-2 rounded-xl transition-all duration-200
    focus:outline-none focus:ring-2 focus:ring-offset-2
    ${hasError
      ? 'border-error-400 focus:ring-error-500 focus:border-error-500 bg-error-50/50'
      : isOpen
      ? 'border-primary-500 focus:ring-primary-500/20 focus:border-primary-500'
      : 'border-gray-200 focus:border-primary-500 focus:ring-primary-500/20'
    }
    ${disabled
      ? 'bg-gray-50 cursor-not-allowed text-gray-500 border-gray-200'
      : 'bg-white hover:border-gray-300 cursor-pointer'
    }
    ${fullWidth ? 'w-full' : ''}
    flex items-center justify-between
  `;

  return (
    <div className={containerClasses} ref={dropdownRef}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {typeof label === 'string' ? label : label}
        </label>
      )}

      <div className="relative">
        {/* Trigger */}
        <button
          type="button"
          onClick={handleToggle}
          disabled={disabled}
          className={triggerClasses}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <span
            className={`truncate flex-1 text-left ${
              !selectedOption ? 'text-gray-400' : 'text-gray-900'
            }`}
          >
            {displayValue}
          </span>
          <i
            className={`fas fa-chevron-down ml-2 text-gray-400 transition-transform duration-200 ${
              isOpen ? 'transform rotate-180' : ''
            }`}
          />
        </button>

        {/* Dropdown Menu */}
        {isOpen && !disabled && (
          <div
            className="absolute z-50 w-full mt-2 bg-white/95 backdrop-blur-sm border-2 border-gray-200 rounded-xl shadow-xl overflow-hidden animate-fade-in"
            style={{ 
              maxHeight,
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
            }}
          >
            {/* Search Input */}
            {searchable && (
              <div className="p-3 border-b border-gray-200/80 bg-gradient-to-b from-gray-50/80 to-white">
                <div className="relative">
                  <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    placeholder="Rechercher..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white transition-all duration-200"
                  />
                </div>
              </div>
            )}

            {/* Options List */}
            <div ref={listRef} className="overflow-hidden">
              <Scrollbar direction="vertical" className="max-h-[250px]">
                {filteredOptions.length === 0 ? (
                  <div className="px-4 py-8 text-center text-gray-500 text-sm">
                    <i className="fas fa-search mb-2 text-gray-400" />
                    <p>Aucun résultat trouvé</p>
                  </div>
                ) : (
                  <div className="py-1">
                    {filteredOptions.map((option, index) => {
                      const isSelected = option.value === value;
                      const isHighlighted = index === highlightedIndex;
                      const isDisabled = option.disabled;

                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => !isDisabled && handleSelect(option.value)}
                          disabled={isDisabled}
                          className={`
                            w-full px-4 py-3 text-left text-sm transition-all duration-200
                            flex items-center justify-between
                            ${
                              isDisabled
                                ? 'text-gray-400 cursor-not-allowed opacity-50'
                                : isSelected
                                ? 'bg-gradient-to-r from-primary-50 to-primary-50/50 text-primary-700 font-medium shadow-sm'
                                : isHighlighted
                                ? 'bg-gradient-to-r from-primary-50/80 to-primary-50/40 text-gray-900'
                                : 'text-gray-700 hover:bg-gray-50/80'
                            }
                          `}
                          onMouseEnter={() => !isDisabled && setHighlightedIndex(index)}
                        >
                          <span className="truncate flex-1">{option.label}</span>
                          {isSelected && (
                            <i className="fas fa-check ml-2 text-primary-600 flex-shrink-0 animate-fade-in" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </Scrollbar>
            </div>
          </div>
        )}
      </div>

      {/* Error / Helper Text */}
      {error && (
        <p className="mt-1 text-sm text-error-600">{error}</p>
      )}
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500">{helperText}</p>
      )}
    </div>
  );
}

