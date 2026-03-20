export interface LocationDisplayProps {
  location: string;
  icon?: string;
  className?: string;
}

export default function LocationDisplay({
  location,
  icon = 'fa-map-marker-alt',
  className = '',
}: LocationDisplayProps) {
  return (
    <div className={`flex items-center gap-2 text-sm text-gray-500 ${className}`}>
      <i className={`fas ${icon}`} />
      <span>{location}</span>
    </div>
  );
}

