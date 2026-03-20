import { FormField } from '../FormField';
import { Scrollbar } from '../Scrollbar';

export interface IconPickerProps {
  label?: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  icons: string[];
  error?: string;
  preview?: boolean;
  className?: string;
}

// Helper function pour obtenir la classe CSS complète de l'icône
const getIconClassName = (iconValue: string): string => {
  // Si c'est une icône custom (fa-kit), on l'utilise directement
  if (iconValue.startsWith('fa-kit')) {
    return iconValue;
  }
  // Sinon, on ajoute le préfixe fas pour FontAwesome standard
  return `fas ${iconValue}`;
};

export default function IconPicker({
  label,
  required,
  value,
  onChange,
  icons,
  error,
  preview = true,
  className = '',
}: IconPickerProps) {
  return (
    <FormField label={label} required={required} error={error} className={className}>
      <Scrollbar direction="vertical" className="max-h-64">
        <div className="grid grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-3 p-4 border border-gray-300 rounded-lg">
          {icons.map((iconValue) => (
            <button
              key={iconValue}
              type="button"
              onClick={() => onChange(iconValue)}
              className={`flex items-center justify-center p-3 border rounded-lg transition-colors hover:bg-gray-50 ${
                value === iconValue
                  ? 'border-primary-500 bg-primary-50 text-primary-600'
                  : 'border-gray-300 text-gray-700'
              }`}
              title={iconValue}
            >
              <i className={`${getIconClassName(iconValue)} text-2xl`} />
            </button>
          ))}
        </div>
      </Scrollbar>
      {preview && (
        <div className="mt-2 flex items-center gap-2">
          <span className="text-sm text-gray-600">Aperçu:</span>
          <i className={`${getIconClassName(value)} text-primary-600 text-2xl`} />
        </div>
      )}
    </FormField>
  );
}

