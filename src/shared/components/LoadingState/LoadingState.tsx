import { ReactNode } from 'react';
import { MusicLoader } from '../MusicLoader';

export interface LoadingStateProps {
  text?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  fullScreen?: boolean;
  useMusicLoader?: boolean;
  className?: string;
}

export default function LoadingState({
  text = 'Chargement...',
  size = 'md',
  fullScreen = false,
  useMusicLoader = true,
  className = '',
}: LoadingStateProps) {
  const content = (
    <div className={`flex flex-col items-center justify-center ${fullScreen ? 'h-screen' : 'h-64'} ${className}`}>
      {useMusicLoader ? (
        <MusicLoader size={size} text={text} />
      ) : (
        <div className="text-center">
          <i className={`fas fa-spinner fa-spin text-primary-500 ${size === 'sm' ? 'text-2xl' : size === 'md' ? 'text-4xl' : size === 'lg' ? 'text-5xl' : 'text-6xl'} mb-4`} />
          {text && (
            <p className="text-gray-600">{text}</p>
          )}
        </div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 bg-white/80 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return content;
}

