import { useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle, faExclamationTriangle, faInfoCircle, faTimesCircle, faTimes } from '@fortawesome/pro-solid-svg-icons';

export interface ToastProps {
  id: string;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  onClose: (id: string) => void;
}

const typeStyles = {
  success: {
    bg: 'bg-green-50',
    border: 'border-green-600',
    icon: faCheckCircle,
    iconColor: 'text-green-600',
    textColor: 'text-green-800',
  },
  error: {
    bg: 'bg-red-50',
    border: 'border-red-600',
    icon: faTimesCircle,
    iconColor: 'text-red-600',
    textColor: 'text-red-800',
  },
  warning: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-600',
    icon: faExclamationTriangle,
    iconColor: 'text-yellow-600',
    textColor: 'text-yellow-800',
  },
  info: {
    bg: 'bg-blue-50',
    border: 'border-blue-600',
    icon: faInfoCircle,
    iconColor: 'text-blue-600',
    textColor: 'text-blue-800',
  },
};

export default function Toast({ id, message, type = 'info', duration = 5000, onClose }: ToastProps) {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose(id);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [id, duration, onClose]);

  const styles = typeStyles[type];

  return (
    <div
      className={`${styles.bg} border-l-4 ${styles.border} rounded-lg shadow-lg p-4 mb-4 flex items-start gap-3 min-w-[300px] max-w-md`}
    >
      <FontAwesomeIcon icon={styles.icon} className={`${styles.iconColor} text-lg flex-shrink-0 mt-0.5`} />
      <p className={`${styles.textColor} text-sm flex-1`}>{message}</p>
      <button
        onClick={() => onClose(id)}
        className={`${styles.iconColor} hover:opacity-75 flex-shrink-0`}
      >
        <FontAwesomeIcon icon={faTimes} />
      </button>
    </div>
  );
}

