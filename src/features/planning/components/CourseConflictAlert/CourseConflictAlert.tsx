import { CourseConflict } from '../../services/courseConflictService';
import { Alert } from '../../../../shared/components/Alert';
import { Button } from '../../../../shared/components/Button';
import { Badge } from '../../../../shared/components/Badge';

export interface CourseConflictAlertProps {
  conflicts: CourseConflict[];
  onResolve: () => void;
}

export default function CourseConflictAlert({
  conflicts,
  onResolve,
}: CourseConflictAlertProps) {
  if (conflicts.length === 0) return null;

  const errorCount = conflicts.filter((c) => c.severity === 'error').length;
  const warningCount = conflicts.filter((c) => c.severity === 'warning').length;
  const variant = errorCount > 0 ? 'error' : 'warning';

  return (
    <Alert variant={variant}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <i className="fas fa-exclamation-triangle text-lg" />
            <h3 className="text-lg font-semibold">
              Conflits de planning détectés
            </h3>
          </div>
          <p className="text-sm mb-2">
            {conflicts.length} conflit{conflicts.length > 1 ? 's' : ''} détecté
            {conflicts.length > 1 ? 's' : ''} dans le planning :
          </p>
          <div className="flex items-center gap-4 text-sm">
            {errorCount > 0 && (
              <div className="flex items-center gap-2">
                <Badge variant="error" size="sm">{errorCount}</Badge>
                <span className="text-gray-700">erreur{errorCount > 1 ? 's' : ''}</span>
              </div>
            )}
            {warningCount > 0 && (
              <div className="flex items-center gap-2">
                <Badge variant="warning" size="sm">{warningCount}</Badge>
                <span className="text-gray-700">avertissement{warningCount > 1 ? 's' : ''}</span>
              </div>
            )}
          </div>
        </div>
        <div className="flex-shrink-0">
          <Button
            variant="primary"
            size="sm"
            onClick={onResolve}
            icon="fa-tools"
          >
            Résoudre les conflits
          </Button>
        </div>
      </div>
    </Alert>
  );
}

