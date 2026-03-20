import { Lesson } from '../../../../shared/types';
import { getInstrumentColor } from '../../utils/lessonColors';
import { getInstrumentIconClass } from '../../../../shared/utils/instrumentIconUtils';
import { formatEstablishment } from '../../../../shared/utils/roomUtils';

interface LessonEventCardProps {
  lesson: Lesson;
  size?: 'compact' | 'normal' | 'large';
  onClick?: () => void;
}

export default function LessonEventCard({
  lesson,
  size = 'normal',
  onClick,
}: LessonEventCardProps) {
  const instrument = lesson.course?.instrument;
  const colors = instrument ? getInstrumentColor(instrument) : { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-300' };
  
  // Tailles différentes selon le contexte
  const sizeClasses = {
    compact: 'text-xs p-1',
    normal: 'text-xs p-2',
    large: 'text-sm p-3',
  };

  const iconSizeClasses = {
    compact: 'text-xs',
    normal: 'text-sm',
    large: 'text-base',
  };

  const baseClasses = `${colors.bg} ${colors.text} ${colors.border} border rounded cursor-pointer hover:opacity-90 transition-opacity ${sizeClasses[size]}`;

  return (
    <div
      className={baseClasses}
      onClick={onClick}
      title={lesson.title}
    >
      <div className="flex items-start gap-1.5">
        {/* Icône de l'instrument */}
        {instrument && (
          <div className="flex-shrink-0 mt-0.5">
            <i className={`${getInstrumentIconClass(instrument.icon)} ${instrument.icon} ${iconSizeClasses[size]}`} />
          </div>
        )}
        
        {/* Contenu */}
        <div className="flex-1 min-w-0">
          {/* Nom du cours */}
          <div className="font-semibold truncate">{lesson.title}</div>
          
          {/* Informations supplémentaires (seulement en taille normal ou large) */}
          {(size === 'normal' || size === 'large') && (
            <div className="mt-1 space-y-0.5 text-xs opacity-90">
              {/* Professeur */}
              {lesson.teacher && (
                <div className="truncate">
                  <i className="fas fa-user mr-1" />
                  {lesson.teacher.firstName} {lesson.teacher.lastName}
                </div>
              )}
              
              {/* Lieu et salle */}
              {lesson.room && (
                <div className="truncate">
                  <i className="fas fa-map-marker-alt mr-1" />
                  {formatEstablishment(lesson.room.establishment)} - {lesson.room.name}
                </div>
              )}
              
              {/* Horaires */}
              {lesson.startTime && lesson.endTime && (
                <div className="truncate">
                  <i className="fas fa-clock mr-1" />
                  {lesson.startTime} - {lesson.endTime}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

