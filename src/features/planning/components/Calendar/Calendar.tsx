import { useState, useEffect } from 'react';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths, isSameDay, isSameMonth } from 'date-fns';
import { Lesson } from '../../../../shared/types';
import { LessonService } from '../../services/lessonService';
import { formatDateLong, formatMonth } from '../../../../shared/utils/dateUtils';
import { Scrollbar } from '../../../../shared/components';
import LessonEventCard from './LessonEventCard';

export interface CalendarProps {
  view: 'day' | 'week' | 'month';
  date: Date;
  onDateChange: (date: Date) => void;
  events?: Lesson[];
  onEventClick?: (event: Lesson) => void;
  filters?: {
    teacherId?: string;
    studentId?: string;
    roomId?: string;
  };
}

export default function Calendar({
  view,
  date,
  onDateChange,
  events = [],
  onEventClick,
  filters,
}: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(date);

  // Synchroniser l'état local avec la prop date
  useEffect(() => {
    setCurrentDate(date);
  }, [date]);

  const handlePrevious = () => {
    let newDate: Date;
    if (view === 'month') {
      newDate = subMonths(currentDate, 1);
    } else if (view === 'week') {
      newDate = new Date(currentDate.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else {
      newDate = new Date(currentDate.getTime() - 24 * 60 * 60 * 1000);
    }
    setCurrentDate(newDate);
    onDateChange(newDate);
  };

  const handleNext = () => {
    let newDate: Date;
    if (view === 'month') {
      newDate = addMonths(currentDate, 1);
    } else if (view === 'week') {
      newDate = new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000);
    } else {
      newDate = new Date(currentDate.getTime() + 24 * 60 * 60 * 1000);
    }
    setCurrentDate(newDate);
    onDateChange(newDate);
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    onDateChange(today);
  };

  // Vue mois
  if (view === 'month') {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
    const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

    const weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

    return (
      <div className="bg-white rounded-lg shadow p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            {formatMonth(currentDate)}
          </h2>
          <div className="flex gap-2">
            <button
              onClick={handlePrevious}
              className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <i className="fas fa-chevron-left" />
            </button>
            <button
              onClick={handleToday}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Aujourd'hui
            </button>
            <button
              onClick={handleNext}
              className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <i className="fas fa-chevron-right" />
            </button>
          </div>
        </div>

        {/* Calendrier */}
        <div className="grid grid-cols-7 gap-1">
          {/* Jours de la semaine */}
          {weekDays.map((day) => (
            <div key={day} className="p-2 text-center text-sm font-semibold text-gray-600">
              {day}
            </div>
          ))}

          {/* Jours du mois */}
          {days.map((day) => {
            const dayEvents = events.filter((event) => {
              const eventDate = new Date(event.date);
              return isSameDay(eventDate, day);
            });

            const isCurrentMonth = isSameMonth(day, currentDate);
            const isToday = isSameDay(day, new Date());

            return (
              <div
                key={day.toISOString()}
                className={`
                  min-h-24 p-2 border border-gray-200 rounded
                  ${isCurrentMonth ? 'bg-white' : 'bg-gray-50'}
                  ${isToday ? 'ring-2 ring-primary-500' : ''}
                  cursor-pointer hover:bg-gray-50
                `}
                onClick={() => {
                  setCurrentDate(day);
                  onDateChange(day);
                }}
              >
                <div
                  className={`
                    text-sm font-medium mb-1
                    ${isCurrentMonth ? 'text-gray-900' : 'text-gray-400'}
                    ${isToday ? 'text-primary-600' : ''}
                  `}
                >
                  {format(day, 'd')}
                </div>
                <div className="space-y-1">
                  {dayEvents.slice(0, 3).map((event) => (
                    <div
                      key={event.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEventClick?.(event);
                      }}
                    >
                      <LessonEventCard
                        lesson={event}
                        size="compact"
                        onClick={() => onEventClick?.(event)}
                      />
                    </div>
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="text-xs text-gray-500">
                      +{dayEvents.length - 3} autres
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Vue semaine
  if (view === 'week') {
    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({
      start: weekStart,
      end: endOfWeek(currentDate, { weekStartsOn: 1 }),
    });

    const hours = Array.from({ length: 14 }, (_, i) => i + 8); // 8h à 21h

    return (
      <div className="bg-white rounded-lg shadow p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Semaine du {format(weekStart, 'd MMM yyyy')}
          </h2>
          <div className="flex gap-2">
            <button
              onClick={handlePrevious}
              className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <i className="fas fa-chevron-left" />
            </button>
            <button
              onClick={handleToday}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Aujourd'hui
            </button>
            <button
              onClick={handleNext}
              className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <i className="fas fa-chevron-right" />
            </button>
          </div>
        </div>

        {/* Calendrier semaine */}
        <Scrollbar direction="horizontal">
          <div className="min-w-full">
            <div className="grid grid-cols-8 border border-gray-200">
              {/* Colonne heures */}
              <div className="border-r border-gray-200">
                {hours.map((hour) => (
                  <div
                    key={hour}
                    className="h-16 border-b border-gray-200 p-2 text-sm text-gray-600"
                  >
                    {hour}h
                  </div>
                ))}
              </div>

              {/* Colonnes jours */}
              {weekDays.map((day) => {
                const dayEvents = events.filter((event) => {
                  const eventDate = new Date(event.date);
                  return isSameDay(eventDate, day);
                });

                return (
                  <div key={day.toISOString()} className="border-r border-gray-200">
                    <div className="p-2 text-center font-semibold border-b border-gray-200">
                      <div className="text-sm text-gray-600">
                        {format(day, 'EEE')}
                      </div>
                      <div className="text-lg">
                        {format(day, 'd')}
                      </div>
                    </div>
                    {hours.map((hour) => {
                      // Filtrer les événements qui commencent à cette heure exacte
                      const hourEvents = dayEvents.filter((event) => {
                        if (!event.startTime) return false;
                        const timeParts = event.startTime.split(':');
                        if (timeParts.length === 0) return false;
                        const eventHour = parseInt(timeParts[0], 10);
                        return !isNaN(eventHour) && eventHour === hour;
                      });

                      return (
                        <div
                          key={hour}
                          className="h-16 border-b border-gray-200 p-1 relative"
                        >
                          {hourEvents.map((event) => {
                            if (!event.startTime || !event.endTime) return null;
                            
                            const startParts = event.startTime.split(':');
                            const endParts = event.endTime.split(':');
                            if (startParts.length === 0 || endParts.length === 0) return null;
                            const startHour = parseInt(startParts[0], 10);
                            const startMin = parseInt(startParts[1] || '0', 10);
                            const endHour = parseInt(endParts[0], 10);
                            const endMin = parseInt(endParts[1] || '0', 10);
                            if (isNaN(startHour) || isNaN(endHour)) return null;
                            
                            // Calculer la durée totale en minutes
                            const startTotalMinutes = startHour * 60 + startMin;
                            const endTotalMinutes = endHour * 60 + endMin;
                            const durationMinutes = endTotalMinutes - startTotalMinutes;
                            
                            // Position verticale (offset dans l'heure en pourcentage)
                            const topOffset = (startMin / 60) * 100;
                            
                            // Hauteur en pourcentage de la cellule (1h = 64px = 100%)
                            // Si l'événement s'étend sur plusieurs cellules, on calcule la hauteur visible dans cette cellule
                            const endCellHour = hour + Math.floor((durationMinutes + startMin) / 60);
                            const isMultiCell = endCellHour > hour;
                            
                            // Hauteur visible dans cette cellule (en pourcentage de la hauteur de la cellule)
                            let heightPercent: number;
                            if (isMultiCell) {
                              // Si l'événement s'étend sur plusieurs cellules, prendre la hauteur restante de cette cellule
                              heightPercent = 100 - topOffset;
                            } else {
                              // Sinon, calculer la hauteur exacte
                              heightPercent = (durationMinutes / 60) * 100;
                            }
                            
                            return (
                              <div
                                key={event.id}
                                className="absolute left-1 right-1"
                                style={{
                                  top: `${topOffset}%`,
                                  height: `${Math.max(heightPercent, 20)}%`, // Minimum 20% pour visibilité
                                  zIndex: 1,
                                }}
                                onClick={() => onEventClick?.(event)}
                              >
                                <LessonEventCard
                                  lesson={event}
                                  size="normal"
                                  onClick={() => onEventClick?.(event)}
                                />
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </Scrollbar>
      </div>
    );
  }

  // Vue jour
  const dayEvents = events.filter((event) => {
    const eventDate = new Date(event.date);
    return isSameDay(eventDate, currentDate);
  });

  const hours = Array.from({ length: 14 }, (_, i) => i + 8); // 8h à 21h

  return (
    <div className="bg-white rounded-lg shadow p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {formatDateLong(currentDate)}
        </h2>
        <div className="flex gap-2">
          <button
            onClick={handlePrevious}
            className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <i className="fas fa-chevron-left" />
          </button>
          <button
            onClick={handleToday}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Aujourd'hui
          </button>
          <button
            onClick={handleNext}
            className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <i className="fas fa-chevron-right" />
          </button>
        </div>
      </div>

      {/* Calendrier jour */}
      <div className="space-y-2">
        {hours.map((hour) => {
          const hourEvents = dayEvents.filter((event) => {
            if (!event.startTime) return false;
            const timeParts = event.startTime.split(':');
            if (timeParts.length === 0) return false;
            const eventHour = parseInt(timeParts[0], 10);
            return !isNaN(eventHour) && eventHour === hour;
          });

          return (
            <div key={hour} className="flex gap-4 border-b border-gray-200 pb-2">
              <div className="w-16 text-sm text-gray-600 font-medium">{hour}h</div>
              <div className="flex-1 space-y-2">
                {hourEvents.map((event) => (
                  <LessonEventCard
                    key={event.id}
                    lesson={event}
                    size="large"
                    onClick={() => onEventClick?.(event)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

