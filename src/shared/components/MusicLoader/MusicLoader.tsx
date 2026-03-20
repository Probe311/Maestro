import { ReactNode } from 'react';

export interface MusicLoaderProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  className?: string;
}

const sizeClasses = {
  sm: 'text-2xl',
  md: 'text-4xl',
  lg: 'text-6xl',
};

export default function MusicLoader({
  size = 'md',
  text,
  className = '',
}: MusicLoaderProps) {
  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className="relative flex items-center justify-center mb-4">
        {/* Notes de musique animées */}
        <div className="relative w-40 h-20 flex items-center justify-center">
          {/* Note 1 - Gauche */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 music-note-1">
            <i className={`fas fa-music ${sizeClasses[size]} text-primary-500`} />
          </div>
          
          {/* Note 2 - Centre gauche */}
          <div className="absolute left-1/4 top-1/2 -translate-y-1/2 music-note-2">
            <i className={`fas fa-music ${sizeClasses[size]} text-primary-400`} />
          </div>
          
          {/* Note 3 - Centre */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 music-note-3">
            <i className={`fas fa-music ${sizeClasses[size]} text-primary-600`} />
          </div>
          
          {/* Note 4 - Centre droit */}
          <div className="absolute right-1/4 top-1/2 -translate-y-1/2 music-note-4">
            <i className={`fas fa-music ${sizeClasses[size]} text-primary-400`} />
          </div>
          
          {/* Note 5 - Droite */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 music-note-5">
            <i className={`fas fa-music ${sizeClasses[size]} text-primary-500`} />
          </div>
        </div>
      </div>
      {text && (
        <p className="text-gray-600 text-sm animate-pulse">{text}</p>
      )}
    </div>
  );
}

