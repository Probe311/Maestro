import { useState, useEffect, useCallback, useMemo } from 'react';
import { Lesson, Room, Instrument, Teacher, Course } from '../../../shared/types';
import { LessonService } from '../services/lessonService';
import { ConflictService } from '../services/conflictService';
import { CourseConflictService, CourseConflict } from '../services/courseConflictService';
import { Calendar } from '../components/Calendar';
import { Button } from '../../../shared/components/Button';
import { useAuthStore } from '../../../shared/store/authStore';
import { UserRole } from '../../../shared/constants/roles';
import { PlanningFilters, PlanningFiltersType } from '../components/PlanningFilters';
import { format, startOfWeek, endOfWeek } from 'date-fns';
import { formatEstablishment } from '../../../shared/utils/roomUtils';
import { StorageService } from '../../../shared/services/storageService';
import { initializeMockData } from '../../../shared/services/mockData';
import ConflictAlert from '../components/ConflictAlert';
import CourseConflictAlert from '../components/CourseConflictAlert/CourseConflictAlert';
import CourseConflictResolutionModal from '../components/CourseConflictResolutionModal/CourseConflictResolutionModal';
import LessonDetailModal from '../components/LessonDetailModal';
import { RecurrenceManager } from '../components/RecurrenceManager';
import { CourseService } from '../services/courseService';
import { RecurrenceType } from '../../../shared/types';
import { useToast } from '../../../shared/components/Toast';
import { LoadingState } from '../../../shared/components/LoadingState';
import { Conflict, ConflictResolution } from '../services/conflictService';

type ViewType = 'day' | 'week' | 'month';

export default function PlanningPage() {
  const toast = useToast();
  const [view, setView] = useState<ViewType>('week');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [filters, setFilters] = useState<PlanningFiltersType>({});
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuthStore();

  // États pour les modals
  const [isLessonDetailModalOpen, setIsLessonDetailModalOpen] = useState(false);
  const [isRecurrenceManagerOpen, setIsRecurrenceManagerOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [selectedCourseForRecurrence, setSelectedCourseForRecurrence] = useState<string | null>(null);
  const [coursesWithUngeneratedLessons, setCoursesWithUngeneratedLessons] = useState<Course[]>([]);
  
  // États pour les conflits de leçons (ancien système)
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [conflictResolutions, setConflictResolutions] = useState<ConflictResolution[]>([]);
  
  // États pour les conflits de cours
  const [courseConflicts, setCourseConflicts] = useState<CourseConflict[]>([]);
  const [isConflictResolutionModalOpen, setIsConflictResolutionModalOpen] = useState(false);

  const loadLessons = useCallback(async () => {
    setIsLoading(true);
    try {
      // Calculer la plage de dates selon la vue
      let startDate: Date;
      let endDate: Date;
      
      if (view === 'day') {
        startDate = new Date(currentDate);
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date(currentDate);
        endDate.setHours(23, 59, 59, 999);
      } else if (view === 'week') {
        startDate = startOfWeek(currentDate, { weekStartsOn: 1 });
        endDate = endOfWeek(currentDate, { weekStartsOn: 1 });
      } else {
        // Vue mois : charger le mois complet
        const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
        startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
        endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
      }

      // Charger uniquement les leçons de la période visible (optimisation majeure)
      let loadedLessons = LessonService.getByDateRange(startDate, endDate);

    // Filtrer par professeur si c'est un professeur
    if (user?.role === UserRole.TEACHER) {
        loadedLessons = loadedLessons.filter((l) => l.teacherId === user.id);
    }

    // Filtrer par élève si c'est un élève
    if (user?.role === UserRole.STUDENT) {
        loadedLessons = loadedLessons.filter((l) =>
          l.students && l.students.some((s) => s.studentId === user.id)
      );
    }

      setLessons(loadedLessons);
    } finally {
      setIsLoading(false);
    }
  }, [user, view, currentDate]);

  // Initialiser les données mockées au chargement (une seule fois)
  useEffect(() => {
    const initializeData = async () => {
      setIsLoading(true);
      try {
        initializeMockData(true);
      } finally {
        // Ne pas mettre isLoading à false ici, loadLessons le fera
      }
    };
    initializeData();
  }, []);

  // Charger les leçons après l'initialisation et quand les dépendances changent
  useEffect(() => {
    loadLessons();
  }, [loadLessons]);

  // Charger les cours avec leçons non générées (pour les admins)
  useEffect(() => {
    if (user && (user.role === UserRole.ADMIN || user.role === UserRole.SECRETARY || user.role === UserRole.DIRECTOR)) {
      const allCourses = CourseService.getAll();
      const coursesWithUngenerated = allCourses.filter(course => {
        if (!course.schedule || course.schedule.recurrence === RecurrenceType.ONCE) {
          return false;
        }
        return CourseService.hasUngeneratedLessons(course.id);
      });
      setCoursesWithUngeneratedLessons(coursesWithUngenerated);
    }
  }, [user, lessons]);

  // Filtrer les leçons selon les filtres sélectionnés
  const filteredLessons = useMemo(() => {
    return lessons.filter((lesson) => {
      // Filtre par emplacement
      if (filters.establishment && lesson.room?.establishment !== filters.establishment) {
        return false;
      }

      // Filtre par salle
      if (filters.roomId && lesson.roomId !== filters.roomId) {
        return false;
      }

      // Filtre par instrument
      if (filters.instrumentId && lesson.course?.instrumentId !== filters.instrumentId) {
        return false;
      }

      // Filtre par professeur
      if (filters.teacherId && lesson.teacherId !== filters.teacherId) {
        return false;
      }

      return true;
    });
  }, [lessons, filters]);

  // Détecter les conflits uniquement sur les leçons visibles (optimisation)
  useEffect(() => {
    if (filteredLessons.length === 0) {
      setConflicts([]);
      setConflictResolutions([]);
      return;
    }

    // Détecter les conflits uniquement pour les leçons filtrées (visibles)
    const visibleConflicts: Conflict[] = [];
    const processedPairs = new Set<string>();

    filteredLessons.forEach((lesson) => {
      const lessonConflicts = ConflictService.detectConflicts(lesson, filteredLessons);
      lessonConflicts.forEach((conflict) => {
        // Vérifier que le conflit concerne une leçon visible
        const conflictingLesson = filteredLessons.find(l => l.id === conflict.conflictingLessonId);
        if (conflictingLesson) {
          // Éviter les doublons
          const pairKey = [conflict.lessonId, conflict.conflictingLessonId]
            .sort()
            .join('-');
          
          if (!processedPairs.has(pairKey)) {
            processedPairs.add(pairKey);
            visibleConflicts.push(conflict);
          }
        }
      });
    });

    setConflicts(visibleConflicts);
    
    // Générer des suggestions pour chaque conflit visible
    const resolutions: ConflictResolution[] = [];
    visibleConflicts.forEach((conflict) => {
      const lesson = filteredLessons.find(l => l.id === conflict.lessonId);
      if (lesson) {
        const suggestions = ConflictService.suggestAlternatives(lesson, conflict);
        if (suggestions.length > 0) {
          resolutions.push(...suggestions);
        }
      }
    });
    setConflictResolutions(resolutions);
  }, [filteredLessons]);

  // Détecter les conflits de cours (créneaux récurrents + leçons générées)
  useEffect(() => {
    if (isLoading) return;

    const allCourses = CourseService.getAll();
    const allLessons = LessonService.getAll();
    
    const detectedConflicts = CourseConflictService.detectAllConflicts(allCourses, allLessons);
    setCourseConflicts(detectedConflicts);
  }, [isLoading, lessons]);

  const handleEventClick = (event: Lesson) => {
    setSelectedLesson(event);
    setIsLessonDetailModalOpen(true);
  };

  const handleOpenRecurrenceManager = (courseId?: string) => {
    if (courseId) {
      setSelectedCourseForRecurrence(courseId);
    } else if (coursesWithUngeneratedLessons.length > 0) {
      setSelectedCourseForRecurrence(coursesWithUngeneratedLessons[0].id);
    }
    setIsRecurrenceManagerOpen(true);
  };

  const handleRecurrenceSuccess = () => {
    loadLessons();
    setIsRecurrenceManagerOpen(false);
    setSelectedCourseForRecurrence(null);
  };


  // Fonction pour exporter/imprimer le planning
  const handleExportPrint = () => {
    if (view !== 'week') {
      alert('L\'export/impression est disponible uniquement pour la vue semaine.');
      return;
    }

    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
    
    // Préparer les informations des filtres actifs
    const rooms = StorageService.get<Room[]>('rooms') || [];
    const instruments = StorageService.get<Instrument[]>('instruments') || [];
    const teachers = StorageService.get<Teacher[]>('teachers') || [];
    
    const activeFilters: string[] = [];
    if (filters.establishment) {
      activeFilters.push(`Emplacement: ${formatEstablishment(filters.establishment)}`);
    }
    if (filters.roomId) {
      const room = rooms.find(r => r.id === filters.roomId);
      if (room) activeFilters.push(`Salle: ${room.name}`);
    }
    if (filters.instrumentId) {
      const instrument = instruments.find(i => i.id === filters.instrumentId);
      if (instrument) activeFilters.push(`Instrument: ${instrument.name}`);
    }
    if (filters.teacherId) {
      const teacher = teachers.find(t => t.id === filters.teacherId);
      if (teacher) activeFilters.push(`Professeur: ${teacher.firstName} ${teacher.lastName}`);
    }

    // Créer une nouvelle fenêtre pour l'impression
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    // Générer le contenu HTML pour l'impression
    const weekDays = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
    const hours = Array.from({ length: 14 }, (_, i) => i + 8); // 8h à 21h
    
    const weekDaysDates = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + i);
      return date;
    });

    let html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Planning - Semaine du ${format(weekStart, 'd MMM yyyy')}</title>
        <style>
          @media print {
            @page {
              size: A4 landscape;
              margin: 1cm;
            }
          }
          body {
            font-family: Arial, sans-serif;
            margin: 20px;
          }
          .header {
            margin-bottom: 20px;
            border-bottom: 2px solid #333;
            padding-bottom: 10px;
          }
          .header h1 {
            margin: 0;
            font-size: 24px;
          }
          .header .filters {
            margin-top: 10px;
            font-size: 12px;
            color: #666;
          }
          .header .period {
            margin-top: 5px;
            font-size: 14px;
            font-weight: bold;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 10px;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 4px;
            text-align: left;
          }
          th {
            background-color: #f5f5f5;
            font-weight: bold;
          }
          .time-cell {
            width: 60px;
            text-align: center;
            background-color: #f9f9f9;
          }
          .day-cell {
            width: auto;
          }
          .lesson {
            background-color: #e3f2fd;
            padding: 2px 4px;
            margin: 1px 0;
            border-radius: 2px;
            font-size: 9px;
          }
          .lesson-title {
            font-weight: bold;
          }
          .lesson-details {
            font-size: 8px;
            color: #555;
            margin-top: 2px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Planning du Conservatoire</h1>
          <div class="period">Semaine du ${format(weekStart, 'd MMM yyyy')} au ${format(weekEnd, 'd MMM yyyy')}</div>
        </div>
        <table>
          <thead>
            <tr>
              <th class="time-cell">Heure</th>
              ${weekDaysDates.map((date, i) => 
                `<th class="day-cell">${weekDays[i]}<br/>${format(date, 'd MMM')}</th>`
              ).join('')}
            </tr>
          </thead>
          <tbody>
    `;

    hours.forEach(hour => {
      html += '<tr>';
      html += `<td class="time-cell">${hour}h</td>`;
      
      weekDaysDates.forEach(day => {
        const dayLessons = filteredLessons.filter(lesson => {
          const lessonDate = new Date(lesson.date);
          const isSameDay = lessonDate.getDate() === day.getDate() &&
                           lessonDate.getMonth() === day.getMonth() &&
                           lessonDate.getFullYear() === day.getFullYear();
          
          if (!isSameDay || !lesson.startTime) return false;
          
          const timeParts = lesson.startTime.split(':');
          if (timeParts.length === 0 || !timeParts[0]) return false;
          const lessonHour = parseInt(timeParts[0], 10);
          return !isNaN(lessonHour) && lessonHour === hour;
        });

        html += '<td class="day-cell">';
        dayLessons.forEach(lesson => {
          if (!lesson.startTime || !lesson.endTime) return;
          html += `
            <div class="lesson">
              <div class="lesson-title">${lesson.title}</div>
              <div class="lesson-details">
                ${lesson.course?.instrument?.name || ''} | 
                ${lesson.teacher?.firstName || ''} ${lesson.teacher?.lastName || ''}<br/>
                ${lesson.room ? `${formatEstablishment(lesson.room.establishment)} - ${lesson.room.name}` : ''}<br/>
                ${lesson.startTime} - ${lesson.endTime}
              </div>
            </div>
          `;
        });
        html += '</td>';
      });
      
      html += '</tr>';
    });

    html += `
          </tbody>
        </table>
        <div style="margin-top: 20px; font-size: 10px; color: #666; text-align: center;">
          Généré le ${format(new Date(), 'd MMM yyyy à HH:mm')}
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
    
    // Attendre que le contenu soit chargé puis imprimer
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
      }, 250);
    };
  };

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center justify-between">
        <div>
            <h1 className="text-4xl font-bold mb-2">Planning</h1>
            <p className="text-gray-600 text-lg">
            Consultez et gérez le planning du conservatoire
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={view === 'day' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setView('day')}
              disabled={isLoading}
          >
            Jour
          </Button>
          <Button
            variant={view === 'week' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setView('week')}
              disabled={isLoading}
          >
            Semaine
          </Button>
          <Button
            variant={view === 'month' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setView('month')}
              disabled={isLoading}
          >
            Mois
          </Button>
          {view === 'week' && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportPrint}
                icon="fa-print"
                disabled={isLoading}
            >
              Exporter/Imprimer
            </Button>
          )}
            {(user?.role === UserRole.ADMIN || user?.role === UserRole.SECRETARY || user?.role === UserRole.DIRECTOR) && (
              <>
                {coursesWithUngeneratedLessons.length > 0 && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleOpenRecurrenceManager()}
                    icon="fa-sync-alt"
                    disabled={isLoading}
                  >
                    Générer leçons ({coursesWithUngeneratedLessons.length})
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Barre de filtres */}
      <div className={isLoading ? 'opacity-60 pointer-events-none' : ''}>
        <PlanningFilters 
          filters={filters} 
          onFiltersChange={setFilters}
        />
      </div>

      {/* Alerte de conflits de cours */}
      {!isLoading && courseConflicts.length > 0 && (
        <div className="mb-6">
          <CourseConflictAlert
            conflicts={courseConflicts}
            onResolve={() => setIsConflictResolutionModalOpen(true)}
          />
        </div>
      )}

      {/* Alertes de conflits de leçons (ancien système) */}
      {!isLoading && conflicts.length > 0 && (
        <div className="mb-6">
          <ConflictAlert
            conflicts={conflicts}
            resolutions={conflictResolutions}
            onResolve={(_conflict) => {
              toast.info('Résolution du conflit en cours...');
              // TODO: Implémenter la résolution
            }}
            onDismiss={(conflict) => {
              setConflicts(conflicts.filter((c) => c.lessonId !== conflict.lessonId));
            }}
          />
        </div>
      )}

      {/* Zone de chargement ou calendrier */}
      {isLoading ? (
        <div className="relative min-h-[60vh]">
          <LoadingState 
            text="Chargement du planning..." 
            fullScreen={false}
            className="absolute inset-0"
          />
        </div>
      ) : (
      <Calendar
        view={view}
        date={currentDate}
        onDateChange={setCurrentDate}
        events={filteredLessons}
        onEventClick={handleEventClick}
        />
      )}

      {/* Modals */}
      <LessonDetailModal
        isOpen={isLessonDetailModalOpen}
        onClose={() => {
          setIsLessonDetailModalOpen(false);
          setSelectedLesson(null);
        }}
        lesson={selectedLesson}
        onEdit={() => {
          // TODO: Implémenter l'édition
          toast.info('Édition de leçon à venir');
        }}
        onReschedule={() => {
          // TODO: Implémenter le report
          toast.info('Report de leçon à venir');
        }}
        onCancel={() => {
          // TODO: Implémenter l'annulation
          toast.info('Annulation de leçon à venir');
        }}
      />

      {selectedCourseForRecurrence && (
        <RecurrenceManager
          isOpen={isRecurrenceManagerOpen}
          onClose={() => {
            setIsRecurrenceManagerOpen(false);
            setSelectedCourseForRecurrence(null);
          }}
          courseId={selectedCourseForRecurrence}
          onSuccess={handleRecurrenceSuccess}
        />
      )}

      {/* Modale de résolution des conflits de cours */}
      <CourseConflictResolutionModal
        isOpen={isConflictResolutionModalOpen}
        onClose={() => setIsConflictResolutionModalOpen(false)}
        conflicts={courseConflicts}
        onResolved={() => {
          loadLessons();
          setIsConflictResolutionModalOpen(false);
          // Re-détecter les conflits
          const allCourses = CourseService.getAll();
          const allLessons = LessonService.getAll();
          const detectedConflicts = CourseConflictService.detectAllConflicts(allCourses, allLessons);
          setCourseConflicts(detectedConflicts);
        }}
      />
    </div>
  );
}

