import { Instrument } from '../../types';
import { getInstrumentIconClass } from '../../utils/instrumentIconUtils';

export interface InstrumentIconProps {
  instrument: Instrument | { icon: string; name: string };
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showName?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-xl',
  xl: 'text-3xl',
};

export default function InstrumentIcon({
  instrument,
  size = 'md',
  showName = false,
  className = '',
}: InstrumentIconProps) {
  const iconSizeClass = sizeClasses[size];
  const iconClass = getInstrumentIconClass(instrument.icon);

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <i className={`${iconClass} ${instrument.icon} text-primary-500 ${iconSizeClass}`} />
      {showName && <span className="font-medium">{instrument.name}</span>}
    </div>
  );
}

