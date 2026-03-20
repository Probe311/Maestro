import { ReactNode, useEffect } from 'react';
import { Scrollbar } from '../Scrollbar';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  showCloseButton?: boolean;
  footer?: ReactNode;
  headerActions?: ReactNode;
  className?: string;
}

const sizeClasses = {
  sm: 'max-w-md',
  md: 'max-w-2xl',
  lg: 'max-w-4xl',
  xl: 'max-w-6xl',
  full: 'max-w-full mx-4',
};

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  showCloseButton = true,
  footer,
  headerActions,
  className = '',
}: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-4 pt-8 animate-fade-in"
      onClick={handleOverlayClick}
    >
      <div className={`modal-content ${sizeClasses[size]} ${className} animate-scale-in max-h-[calc(100vh-4rem)] flex flex-col`}>
        {(title || showCloseButton || headerActions) && (
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200/50 flex-shrink-0 gap-4">
            <div className="flex-1 flex items-center gap-4">
              {title && (
                <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
              )}
              {headerActions && (
                <div className="flex items-center gap-3 ml-auto">
                  {headerActions}
                </div>
              )}
            </div>
            {showCloseButton && (
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-200 flex-shrink-0"
                aria-label="Fermer"
              >
                <i className="fas fa-times w-5 h-5" />
              </button>
            )}
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-hidden">
          <Scrollbar direction="vertical" className="h-full">
            <div className="p-1">
              {children}
            </div>
          </Scrollbar>
        </div>

        {footer && <div className="mt-6 pt-4 border-t border-gray-200/50 flex justify-end gap-3 flex-shrink-0">{footer}</div>}
      </div>
    </div>
  );
}

