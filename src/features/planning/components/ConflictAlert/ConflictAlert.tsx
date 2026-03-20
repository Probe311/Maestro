import { Conflict, ConflictResolution } from '../../services/conflictService';
import { Alert } from '../../../../shared/components/Alert';
import { Badge } from '../../../../shared/components/Badge';
import { Button } from '../../../../shared/components/Button';

export interface ConflictAlertProps {
  conflicts: Conflict[];
  resolutions?: ConflictResolution[];
  onResolve?: (conflict: Conflict, resolution?: ConflictResolution) => void;
  onDismiss?: (conflict: Conflict) => void;
}

export default function ConflictAlert({
  conflicts,
  resolutions = [],
  onResolve,
  onDismiss,
}: ConflictAlertProps) {
  if (conflicts.length === 0) return null;

  const getConflictTypeLabel = (type: Conflict['type']) => {
    const labels = {
      teacher: 'Professeur',
      room: 'Salle',
      student: 'Élève',
    };
    return labels[type];
  };

  const getConflictIcon = (type: Conflict['type']) => {
    const icons = {
      teacher: 'fa-user',
      room: 'fa-door-open',
      student: 'fa-user-graduate',
    };
    return icons[type];
  };

  return (
    <div className="space-y-3">
      {conflicts.map((conflict, index) => {
        const resolution = resolutions.find((r) => r.conflict.lessonId === conflict.lessonId);
        const variant = conflict.severity === 'error' ? 'error' : 'warning';

        return (
          <Alert key={index} variant={variant}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <i className={`fas ${getConflictIcon(conflict.type)}`} />
                  <Badge variant={variant === 'error' ? 'error' : 'warning'} size="sm">
                    {getConflictTypeLabel(conflict.type)}
                  </Badge>
                </div>
                <p className="text-sm font-medium mb-1">{conflict.message}</p>
                {resolution && (
                  <div className="mt-2 p-2 bg-white/50 rounded-lg">
                    <p className="text-xs font-medium text-gray-700 mb-1">Suggestion :</p>
                    <p className="text-xs text-gray-600">{resolution.reason}</p>
                    {resolution.suggestedTime && (
                      <p className="text-xs text-gray-500 mt-1">
                        Nouveau créneau : {resolution.suggestedTime}
                      </p>
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {onResolve && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => onResolve(conflict, resolution)}
                    icon="fa-check"
                  >
                    Résoudre
                  </Button>
                )}
                {onDismiss && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDismiss(conflict)}
                    icon="fa-times"
                  >
                    Ignorer
                  </Button>
                )}
              </div>
            </div>
          </Alert>
        );
      })}
    </div>
  );
}

