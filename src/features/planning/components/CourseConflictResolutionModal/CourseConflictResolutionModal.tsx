import { useState, useEffect } from 'react';
import { CourseConflict } from '../../services/courseConflictService';
import { Teacher, Room } from '../../../../shared/types';
import { CourseService } from '../../services/courseService';
import { LessonService } from '../../services/lessonService';
import { StorageService } from '../../../../shared/services/storageService';
import { Modal } from '../../../../shared/components/Modal';
import { Button } from '../../../../shared/components/Button';
import { Badge } from '../../../../shared/components/Badge';
import { useToast } from '../../../../shared/components/Toast';

export interface CourseConflictResolutionModalProps {
  isOpen: boolean;
  onClose: () => void;
  conflicts: CourseConflict[];
  onResolved: () => void;
}

const daysOfWeek = [
  'Dimanche',
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi',
];

export default function CourseConflictResolutionModal({
  isOpen,
  onClose,
  conflicts,
  onResolved,
}: CourseConflictResolutionModalProps) {
  type ConflictResolutionValue = 
    | { dayOfWeek: number; startTime: string; endTime: string }
    | { roomId: string }
    | { teacherId: string }
    | undefined;

  const toast = useToast();
  const [resolvingConflictId, setResolvingConflictId] = useState<string | null>(null);
  const [resolutions, setResolutions] = useState<Record<string, boolean>>({});
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);

  // Charger les données
  useEffect(() => {
    const allTeachers = StorageService.get<Teacher[]>('teachers') || [];
    const allRooms = StorageService.get<Room[]>('rooms') || [];
    setTeachers(allTeachers);
    setRooms(allRooms);
  }, []);

  const getConflictTypeLabel = (type: CourseConflict['type']) => {
    const labels = {
      teacher: 'Professeur',
      room: 'Salle',
      student: 'Élève',
    };
    return labels[type];
  };

  const getConflictIcon = (type: CourseConflict['type']) => {
    const icons = {
      teacher: 'fa-user',
      room: 'fa-door-open',
      student: 'fa-user-graduate',
    };
    return icons[type];
  };

  const handleResolveConflict = async (conflict: CourseConflict, action: string, value?: ConflictResolutionValue) => {
    setResolvingConflictId(`${conflict.courseId1}-${conflict.courseId2}`);
    
    try {
      const course1 = CourseService.getById(conflict.courseId1);
      const course2 = CourseService.getById(conflict.courseId2);

      if (!course1 || !course2) {
        toast.error('Cours introuvable');
        return;
      }

      switch (action) {
        case 'change-time': {
          // Changer le jour/heure du premier cours
          if (value && 'dayOfWeek' in value && 'startTime' in value && 'endTime' in value) {
            CourseService.updateSchedule(conflict.courseId1, {
              dayOfWeek: value.dayOfWeek,
              startTime: value.startTime,
              endTime: value.endTime,
            });
            toast.success('Planning du cours modifié');
          }
          break;
        }
        case 'change-room': {
          // Changer la salle du premier cours
          if (value && 'roomId' in value) {
            CourseService.updateRoom(conflict.courseId1, value.roomId);
            toast.success('Salle du cours modifiée');
          }
          break;
        }
        case 'change-teacher': {
          // Changer le professeur du premier cours
          if (value && 'teacherId' in value) {
            CourseService.updateTeacher(conflict.courseId1, value.teacherId);
            toast.success('Professeur du cours modifié');
          }
          break;
        }
        case 'delete-course': {
          // Supprimer le premier cours
          if (window.confirm(`Êtes-vous sûr de vouloir supprimer le cours "${course1.title}" ?`)) {
            CourseService.delete(conflict.courseId1);
            toast.success('Cours supprimé');
          }
          break;
        }
        case 'delete-lesson': {
          // Supprimer la leçon si c'est un conflit entre leçons
          if (conflict.lessonId1) {
            if (window.confirm('Êtes-vous sûr de vouloir supprimer cette leçon ?')) {
              LessonService.delete(conflict.lessonId1);
              toast.success('Leçon supprimée');
            }
          }
          break;
        }
      }

      // Marquer le conflit comme résolu
      setResolutions((prev) => ({
        ...prev,
        [`${conflict.courseId1}-${conflict.courseId2}`]: true,
      }));

      onResolved();
    } catch (error) {
      toast.error('Erreur lors de la résolution du conflit');
    } finally {
      setResolvingConflictId(null);
    }
  };

  const handleResolveAll = async () => {
    if (!window.confirm('Voulez-vous résoudre automatiquement tous les conflits ?')) {
      return;
    }

    try {
      // Pour chaque conflit, suggérer une résolution automatique
      for (const conflict of conflicts) {
        if (resolutions[`${conflict.courseId1}-${conflict.courseId2}`]) continue;

        const course1 = CourseService.getById(conflict.courseId1);
        const course2 = CourseService.getById(conflict.courseId2);

        if (!course1 || !course2) continue;

        // Résolution automatique selon le type
        if (conflict.type === 'teacher') {
          // Trouver un autre professeur disponible
          const availableTeacher = teachers.find(
            (t) => t.id !== course1.teacherId && t.instruments?.includes(course1.instrumentId)
          );
          if (availableTeacher) {
            await handleResolveConflict(conflict, 'change-teacher', {
              teacherId: availableTeacher.id,
            });
          }
        } else if (conflict.type === 'room') {
          // Trouver une autre salle disponible
          const availableRoom = rooms.find((r) => r.id !== course1.roomId);
          if (availableRoom) {
            await handleResolveConflict(conflict, 'change-room', {
              roomId: availableRoom.id,
            });
          }
        } else if (conflict.type === 'student') {
          // Décaler le cours d'une heure
          const currentTime = conflict.startTime.split(':');
          const hours = parseInt(currentTime[0], 10);
          const minutes = parseInt(currentTime[1], 10);
          const newHours = (hours + 1) % 24;
          const newStartTime = `${String(newHours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
          
          // Calculer la nouvelle heure de fin
          const endTime = conflict.endTime.split(':');
          const endHours = parseInt(endTime[0], 10);
          const endMinutes = parseInt(endTime[1], 10);
          const newEndHours = (endHours + 1) % 24;
          const newEndTime = `${String(newEndHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`;

          await handleResolveConflict(conflict, 'change-time', {
            dayOfWeek: conflict.dayOfWeek,
            startTime: newStartTime,
            endTime: newEndTime,
          });
        }
      }

      toast.success('Tous les conflits ont été résolus automatiquement');
      onResolved();
    } catch (error) {
      toast.error('Erreur lors de la résolution automatique');
    }
  };

  const unresolvedConflicts = conflicts.filter(
    (c) => !resolutions[`${c.courseId1}-${c.courseId2}`]
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Résolution des conflits de planning"
      size="xl"
      footer={
        <div className="flex justify-between items-center">
          <Button
            variant="primary"
            onClick={handleResolveAll}
            disabled={unresolvedConflicts.length === 0}
            icon="fa-magic"
          >
            Résoudre automatiquement tous les conflits
          </Button>
          <Button variant="outline" onClick={onClose}>
            Fermer
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {conflicts.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Aucun conflit détecté
          </div>
        ) : (
          conflicts.map((conflict, index) => {
            const isResolved = resolutions[`${conflict.courseId1}-${conflict.courseId2}`];
            const course1 = CourseService.getById(conflict.courseId1);
            const course2 = CourseService.getById(conflict.courseId2);
            const isResolving = resolvingConflictId === `${conflict.courseId1}-${conflict.courseId2}`;

            if (!course1 || !course2) return null;

            return (
              <div
                key={index}
                className={`border rounded-lg p-4 ${
                  isResolved
                    ? 'bg-gray-50 border-gray-200 opacity-60'
                    : conflict.severity === 'error'
                    ? 'bg-red-50 border-red-200'
                    : 'bg-yellow-50 border-yellow-200'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <i className={`fas ${getConflictIcon(conflict.type)}`} />
                      <Badge
                        variant={conflict.severity === 'error' ? 'error' : 'warning'}
                        size="sm"
                      >
                        {getConflictTypeLabel(conflict.type)}
                      </Badge>
                      {isResolved && (
                        <Badge variant="success" size="sm">
                          Résolu
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm font-medium mb-2">{conflict.message}</p>
                    <div className="text-sm text-gray-600 space-y-1">
                      <div>
                        <strong>Cours 1:</strong> {course1.title} ({daysOfWeek[conflict.dayOfWeek]} {conflict.startTime} - {conflict.endTime})
                      </div>
                      <div>
                        <strong>Cours 2:</strong> {course2.title} ({daysOfWeek[conflict.dayOfWeek]} {conflict.startTime} - {conflict.endTime})
                      </div>
                    </div>
                  </div>
                  {!isResolved && (
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          // Ouvrir un formulaire pour changer le jour/heure
                          const newDay = prompt('Nouveau jour (0-6, 0=Dimanche):', conflict.dayOfWeek.toString());
                          const newStartTime = prompt('Nouvelle heure de début (HH:mm):', conflict.startTime);
                          const newEndTime = prompt('Nouvelle heure de fin (HH:mm):', conflict.endTime);
                          if (newDay && newStartTime && newEndTime) {
                            handleResolveConflict(conflict, 'change-time', {
                              dayOfWeek: parseInt(newDay, 10),
                              startTime: newStartTime,
                              endTime: newEndTime,
                            });
                          }
                        }}
                        disabled={isResolving}
                        icon="fa-clock"
                      >
                        Changer horaire
                      </Button>
                      {conflict.type === 'room' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const roomId = prompt('ID de la nouvelle salle:');
                            if (roomId) {
                              handleResolveConflict(conflict, 'change-room', { roomId });
                            }
                          }}
                          disabled={isResolving}
                          icon="fa-door-open"
                        >
                          Changer salle
                        </Button>
                      )}
                      {conflict.type === 'teacher' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const teacherId = prompt('ID du nouveau professeur:');
                            if (teacherId) {
                              handleResolveConflict(conflict, 'change-teacher', { teacherId });
                            }
                          }}
                          disabled={isResolving}
                          icon="fa-user"
                        >
                          Changer professeur
                        </Button>
                      )}
                      {conflict.lessonId1 ? (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleResolveConflict(conflict, 'delete-lesson')}
                          disabled={isResolving}
                          icon="fa-trash"
                        >
                          Supprimer leçon
                        </Button>
                      ) : (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleResolveConflict(conflict, 'delete-course')}
                          disabled={isResolving}
                          icon="fa-trash"
                        >
                          Supprimer cours
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </Modal>
  );
}

