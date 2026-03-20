import { Lesson } from '../../../../shared/types';
import { Modal } from '../../../../shared/components/Modal';
import { DetailSection } from '../../../../shared/components/DetailSection';
import { InfoItem } from '../../../../shared/components/InfoItem';
import { Badge } from '../../../../shared/components/Badge';
import { Button } from '../../../../shared/components/Button';
import { format } from 'date-fns';
import { LESSON_STATUS_LABELS } from '../../../../shared/constants/status';

export interface LessonDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  lesson: Lesson | null;
  onEdit?: () => void;
  onReschedule?: () => void;
  onCancel?: () => void;
}

export default function LessonDetailModal({
  isOpen,
  onClose,
  lesson,
  onEdit,
  onReschedule,
  onCancel,
}: LessonDetailModalProps) {
  if (!lesson) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Détails de la leçon"
      size="lg"
      footer={
        <div className="flex justify-end gap-3">
          {onCancel && (
            <Button
              variant="danger"
              onClick={onCancel}
              icon="fa-times"
            >
              Annuler la leçon
            </Button>
          )}
          {onReschedule && (
            <Button
              variant="outline"
              onClick={onReschedule}
              icon="fa-calendar-alt"
            >
              Reporter
            </Button>
          )}
          {onEdit && (
            <Button
              variant="primary"
              onClick={onEdit}
              icon="fa-edit"
            >
              Modifier
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        <DetailSection title="Informations générales">
          <InfoItem label="Titre" value={lesson.title} />
          <InfoItem
            label="Date"
            value={format(new Date(lesson.date), 'dd/MM/yyyy')}
          />
          <InfoItem
            label="Horaire"
            value={`${lesson.startTime} - ${lesson.endTime}`}
          />
          <InfoItem
            label="Statut"
            value={
              <Badge variant="info" size="sm">
                {LESSON_STATUS_LABELS[lesson.status]}
              </Badge>
            }
          />
          <InfoItem
            label="Type"
            value={
              <Badge variant="primary" size="sm">
                {lesson.type === 'regular' ? 'Régulière' : lesson.type === 'makeup' ? 'Rattrapage' : 'Remplacement'}
              </Badge>
            }
          />
        </DetailSection>

        <DetailSection title="Professeur">
          <InfoItem
            label="Nom"
            value={`${lesson.teacher.firstName} ${lesson.teacher.lastName}`}
          />
          {lesson.teacher.email && (
            <InfoItem label="Email" value={lesson.teacher.email} />
          )}
        </DetailSection>

        {lesson.room && (
          <DetailSection title="Salle">
            <InfoItem label="Nom" value={lesson.room.name} />
            <InfoItem label="Numéro" value={lesson.room.number} />
          </DetailSection>
        )}

        {lesson.course && (
          <DetailSection title="Cours">
            <InfoItem label="Instrument" value={lesson.course.instrument?.name || 'N/A'} />
            <InfoItem label="Niveau" value={lesson.course.level || 'N/A'} />
          </DetailSection>
        )}

        {lesson.students && lesson.students.length > 0 && (
          <DetailSection title="Élèves">
            <div className="space-y-2">
              {lesson.students.map((lessonStudent) => (
                <div
                  key={lessonStudent.id}
                  className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                >
                  <span className="text-sm font-medium">
                    {lessonStudent.student.firstName} {lessonStudent.student.lastName}
                  </span>
                  <Badge
                    variant={
                      lessonStudent.attendance === 'present'
                        ? 'success'
                        : lessonStudent.attendance === 'absent'
                        ? 'error'
                        : 'warning'
                    }
                    size="sm"
                  >
                    {lessonStudent.attendance === 'present'
                      ? 'Présent'
                      : lessonStudent.attendance === 'absent'
                      ? 'Absent'
                      : lessonStudent.attendance === 'excused'
                      ? 'Excusé'
                      : 'En retard'}
                  </Badge>
                </div>
              ))}
            </div>
          </DetailSection>
        )}

        {lesson.notes && (
          <DetailSection title="Notes">
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{lesson.notes}</p>
          </DetailSection>
        )}

        {lesson.content && (
          <DetailSection title="Contenu">
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{lesson.content}</p>
          </DetailSection>
        )}

        {lesson.homework && (
          <DetailSection title="Devoirs">
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{lesson.homework}</p>
          </DetailSection>
        )}
      </div>
    </Modal>
  );
}

