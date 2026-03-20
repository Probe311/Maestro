import { Teacher } from '../../../../shared/types';
import { ROUTES } from '../../../../shared/constants/routes';
import { Badge, Scrollbar, ActionButtons } from '../../../../shared/components';
import { ContractType } from '../../../../shared/types';
import { getTeacherIcon, getTeacherInstruments } from '../../utils/teacherUtils';
import { getInstrumentIconClass } from '../../../../shared/utils/instrumentIconUtils';

export interface TeacherTableProps {
  teachers: Teacher[];
  onTeacherClick?: (teacher: Teacher) => void;
  onEdit?: (teacher: Teacher) => void;
  onDelete?: (teacher: Teacher) => void;
}

const contractLabels: Record<ContractType, string> = {
  [ContractType.PERMANENT]: 'Permanent',
  [ContractType.TEMPORARY]: 'Temporaire',
  [ContractType.PART_TIME]: 'Temps partiel',
  [ContractType.VOLUNTEER]: 'Bénévole',
};

export default function TeacherTable({ teachers, onTeacherClick, onEdit, onDelete }: TeacherTableProps) {

  if (teachers.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-12 text-center">
        <i className="fas fa-chalkboard-teacher text-gray-300 text-6xl mb-4" />
        <p className="text-gray-600 text-lg mb-2">Aucun professeur trouvé</p>
        <p className="text-gray-500 text-sm">Commencez par ajouter un professeur</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <Scrollbar direction="horizontal">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Professeur
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Numéro
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contrat
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Instruments
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Heures/semaine
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {teachers.map((teacher) => (
              <tr
                key={teacher.id}
                className="hover:bg-gray-50"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      {teacher.avatar ? (
                        <img
                          className="h-10 w-10 rounded-full"
                          src={teacher.avatar}
                          alt={`${teacher.firstName} ${teacher.lastName}`}
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                          <i className={`${getInstrumentIconClass(getTeacherIcon(teacher))} ${getTeacherIcon(teacher)} text-primary-600`} />
                        </div>
                      )}
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {teacher.firstName} {teacher.lastName}
                      </div>
                      {teacher.phone && (
                        <div className="text-sm text-gray-500">{teacher.phone}</div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{teacher.teacherId}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{teacher.email}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Badge variant="info" size="sm">
                    {contractLabels[teacher.contractType]}
                  </Badge>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {(() => {
                      const teacherInstruments = getTeacherInstruments(teacher);
                      if (teacherInstruments.length === 0) {
                        return <span className="text-gray-400">Aucun</span>;
                      }
                      return (
                        <div className="flex items-center gap-2 flex-wrap">
                          {teacherInstruments.map((instrument) => (
                            <span
                              key={instrument.id}
                              className="flex items-center gap-1"
                              title={instrument.name}
                            >
                              <i className={`${getInstrumentIconClass(instrument.icon)} ${instrument.icon} text-primary-600`} />
                            </span>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{teacher.workingHours?.weeklyHours ?? 0}h</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <ActionButtons
                    actions={[
                      ...(onEdit ? [{
                        icon: 'fa-edit',
                        label: 'Modifier',
                        onClick: (e) => {
                          e.stopPropagation();
                          onEdit(teacher);
                        },
                        variant: 'primary' as const,
                      }] : []),
                      ...(onDelete ? [{
                        icon: 'fa-trash',
                        label: 'Supprimer',
                        onClick: (e) => {
                          e.stopPropagation();
                          onDelete(teacher);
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

