import { Student } from '../../../../shared/types';
import { Badge, Scrollbar, EmptyState, ActionButtons, Avatar } from '../../../../shared/components';
import { STUDENT_STATUS_LABELS } from '../../../../shared/constants/status';
import { LEVEL_LABELS } from '../../../../shared/constants/status';

export interface StudentTableProps {
  students: Student[];
  onView?: (student: Student) => void;
  onEdit?: (student: Student) => void;
  onDelete?: (student: Student) => void;
}

const statusColors: Record<string, 'success' | 'warning' | 'error' | 'info' | 'gray'> = {
  active: 'success',
  pending: 'warning',
  suspended: 'error',
  graduated: 'info',
  cancelled: 'gray',
};

export default function StudentTable({ students, onView, onEdit, onDelete }: StudentTableProps) {
  if (students.length === 0) {
    return (
      <EmptyState
        icon="fa-user-graduate"
        title="Aucun élève trouvé"
        description="Commencez par ajouter un élève"
        variant="card"
      />
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <Scrollbar direction="horizontal">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Élève
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Numéro
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Niveau
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Statut
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Instruments
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {students.map((student) => (
              <tr
                key={student.id}
                className="hover:bg-gray-50"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <Avatar
                      src={student.avatar}
                      alt={`${student.firstName} ${student.lastName}`}
                      size="md"
                      shape="circle"
                      fallbackIcon="fa-user"
                      className="flex-shrink-0"
                    />
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {student.firstName} {student.lastName}
                      </div>
                      {student.phone && (
                        <div className="text-sm text-gray-500">{student.phone}</div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{student.studentId}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{student.email}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{LEVEL_LABELS[student.currentLevel]}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Badge variant={statusColors[student.status] || 'gray'} size="sm">
                    {STUDENT_STATUS_LABELS[student.status]}
                  </Badge>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {student.instruments && student.instruments.length > 0 ? (
                      <span className="flex items-center gap-1">
                        <i className="fas fa-music text-primary-500" />
                        {student.instruments.length}
                      </span>
                    ) : (
                      <span className="text-gray-400">Aucun</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <ActionButtons
                    actions={[
                      ...(onView ? [{
                        icon: 'fa-eye',
                        label: 'Voir',
                        onClick: (e) => {
                          e.stopPropagation();
                          onView(student);
                        },
                        variant: 'primary' as const,
                      }] : []),
                      ...(onEdit ? [{
                        icon: 'fa-edit',
                        label: 'Modifier',
                        onClick: (e) => {
                          e.stopPropagation();
                          onEdit(student);
                        },
                        variant: 'primary' as const,
                      }] : []),
                      ...(onDelete ? [{
                        icon: 'fa-trash',
                        label: 'Supprimer',
                        onClick: (e) => {
                          e.stopPropagation();
                          onDelete(student);
                        },
                        variant: 'danger' as const,
                      }] : []),
                    ]}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Scrollbar>
    </div>
  );
}

