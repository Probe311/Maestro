import { useState, useEffect } from 'react';
import { Course, RecurrenceType } from '../../../../shared/types';
import { RecurrenceService } from '../../services/recurrenceService';
import { CourseService } from '../../services/courseService';
import { LessonService } from '../../services/lessonService';
import { Modal, Button } from '../../../../shared/components';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useToast } from '../../../../shared/components/Toast';

export interface RecurrenceManagerProps {
  isOpen: boolean;
  onClose: () => void;
  courseId: string;
  onSuccess?: () => void;
}

const recurrenceLabels: Record<RecurrenceType, string> = {
  [RecurrenceType.ONCE]: 'Unique',
  [RecurrenceType.WEEKLY]: 'Hebdomadaire',
  [RecurrenceType.BIWEEKLY]: 'Bihebdomadaire',
  [RecurrenceType.MONTHLY]: 'Mensuel',
};

export default function RecurrenceManager({
  isOpen,
  onClose,
  courseId,
  onSuccess,
}: RecurrenceManagerProps) {
  const toast = useToast();
  const [course, setCourse] = useState<Course | null>(null);
  const [previewDates, setPreviewDates] = useState<Date[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [existingLessonsCount, setExistingLessonsCount] = useState(0);

  useEffect(() => {
    if (isOpen && courseId) {
      loadCourseData();
    }
  }, [isOpen, courseId]);

  const loadCourseData = () => {
    try {
      const courseData = CourseService.getById(courseId);
      if (!courseData) {
        toast.error('Cours introuvable');
        onClose();
        return;
      }

      setCourse(courseData);

      // Prévisualiser les dates
      if (courseData.schedule && courseData.schedule.recurrence !== RecurrenceType.ONCE) {
        const dates = RecurrenceService.previewRecurrenceDates(
          courseData.schedule,
          courseData.startDate,
          courseData.endDate
        );
        setPreviewDates(dates);

        // Compter les leçons existantes
        const existingLessons = LessonService.getByCourseId(courseId);
        setExistingLessonsCount(existingLessons.length);
      }
    } catch (error) {
      toast.error('Erreur lors du chargement du cours');
      console.error(error);
    }
  };

  const handleGenerate = async () => {
    if (!course) return;

    setIsGenerating(true);
    try {
      const generatedLessons = RecurrenceService.generateLessonsFromCourse(courseId);
      toast.success(`${generatedLessons.length} leçon(s) générée(s) avec succès`);
      onSuccess?.();
      onClose();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la génération des leçons';
      toast.error(errorMessage);
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  if (!course) {
    return null;
  }

  const hasRecurrence = course.schedule && course.schedule.recurrence !== RecurrenceType.ONCE;
  const newLessonsCount = previewDates.length - existingLessonsCount;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Gestion des récurrences"
      size="lg"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} disabled={isGenerating}>
            Annuler
          </Button>
          {hasRecurrence && (
            <Button
              variant="primary"
              onClick={handleGenerate}
              disabled={isGenerating || newLessonsCount === 0}
              loading={isGenerating}
            >
              Générer les leçons ({newLessonsCount})
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        {/* Informations du cours */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-2">{course.title}</h3>
          <div className="text-sm text-gray-600 space-y-1">
            <div>
              <span className="font-medium">Période :</span>{' '}
              {format(course.startDate, 'dd MMMM yyyy', { locale: fr })} -{' '}
              {format(course.endDate, 'dd MMMM yyyy', { locale: fr })}
            </div>
            {course.schedule && (
              <>
                <div>
                  <span className="font-medium">Planning :</span>{' '}
                  {recurrenceLabels[course.schedule.recurrence]} -{' '}
                  {['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'][
                    course.schedule.dayOfWeek
                  ]}{' '}
                  {course.schedule.startTime} - {course.schedule.endTime}
                </div>
                <div>
                  <span className="font-medium">Leçons existantes :</span> {existingLessonsCount}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Prévisualisation */}
        {hasRecurrence ? (
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">
              Prévisualisation ({previewDates.length} date(s) calculée(s))
            </h4>
            <div className="bg-white border border-gray-200 rounded-lg max-h-64 overflow-y-auto">
              <div className="p-4 space-y-2">
                {previewDates.length > 0 ? (
                  previewDates.map((date, index) => {
                    const dateKey = new Date(date).setHours(0, 0, 0, 0);
                    const existingLessons = LessonService.getByCourseId(courseId);
                    const hasLesson = existingLessons.some((lesson) => {
                      const lessonDate = new Date(lesson.date);
                      lessonDate.setHours(0, 0, 0, 0);
                      return lessonDate.getTime() === dateKey;
                    });

                    return (
                      <div
                        key={index}
                        className={`flex items-center justify-between p-2 rounded ${
                          hasLesson ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <i
                            className={`fas ${
                              hasLesson ? 'fa-check-circle text-green-600' : 'fa-circle text-gray-400'
                            }`}
                          />
                          <span className="text-sm">
                            {format(date, 'EEEE dd MMMM yyyy', { locale: fr })}
                          </span>
                        </div>
                        {hasLesson && (
                          <span className="text-xs text-green-600 font-medium">Déjà générée</span>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center text-gray-500 py-4">
                    Aucune date à générer dans la période sélectionnée
                  </div>
                )}
              </div>
            </div>
            {newLessonsCount > 0 && (
              <div className="mt-3 p-3 bg-info-50 border border-info-200 rounded-lg">
                <p className="text-sm text-info-900">
                  <i className="fas fa-info-circle mr-2" />
                  {newLessonsCount} nouvelle(s) leçon(s) sera(ont) générée(s)
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <i className="fas fa-exclamation-circle text-4xl mb-4 text-gray-400" />
            <p>Ce cours n'a pas de récurrence configurée.</p>
            <p className="text-sm mt-2">
              Configurez un planning récurrent dans les paramètres du cours.
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}

