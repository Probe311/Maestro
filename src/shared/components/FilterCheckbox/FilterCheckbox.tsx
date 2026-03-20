export interface FilterCheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
}

export default function FilterCheckbox({
  label,
  checked,
  onChange,
  className = '',
}: FilterCheckboxProps) {
  return (
    <label className={`flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors ${className}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500 focus:ring-2"
      />
      <span className="text-sm text-gray-700 whitespace-nowrap">{label}</span>
    </label>
  );
}

