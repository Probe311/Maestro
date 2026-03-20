import { useState, useEffect } from 'react';
import { StudentInstrument, Student } from '../../../../shared/types';
import { StudentInstrumentService } from '../../services/studentInstrumentService';
import { StudentService } from '../../../students/services/studentService';
import { Button, EmptyState, Badge } from '../../../../shared/components';
import { formatDate } from '../../../../shared/utils/dateUtils';
import { getInstrumentIconClass } from '../../../../shared/utils/instrumentIconUtils';

export interface InstrumentLoanListProps {
  studentId?: string;
  instrumentId?: string;
  showActiveOnly?: boolean;
  onLoanClick?: (loan: StudentInstrument) => void;
  onReturn?: (loan: StudentInstrument) => void;
}

export default function InstrumentLoanList({
  studentId,
  instrumentId,
  showActiveOnly = false,
  onLoanClick,
  onReturn,
}: InstrumentLoanListProps) {
  const [loans, setLoans] = useState<StudentInstrument[]>([]);
  const [students, setStudents] = useState<Record<string, Student>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadLoans();
  }, [studentId, instrumentId, showActiveOnly]);

  const loadLoans = () => {
    setIsLoading(true);
    let allLoans: StudentInstrument[] = [];

    if (studentId) {
      allLoans = showActiveOnly
        ? StudentInstrumentService.getByStudentId(studentId)
        : StudentInstrumentService.getAllByStudentId(studentId);
    } else if (instrumentId) {
      allLoans = StudentInstrumentService.getByInstrumentId(instrumentId);
    } else {
      allLoans = showActiveOnly
        ? StudentInstrumentService.getActiveLoans()
        : StudentInstrumentService.getAll();
    }

    // Trier par date de prêt (plus récent en premier)
    allLoans.sort((a, b) => {
      const dateA = new Date(a.assignedDate).getTime();
      const dateB = new Date(b.assignedDate).getTime();
      return dateB - dateA;
    });

    // Charger les informations des élèves
    const allStudents = StudentService.getAll();
    const studentsMap: Record<string, Student> = {};
    allStudents.forEach((student) => {
      studentsMap[student.id] = student;
    });
    setStudents(studentsMap);

    setLoans(allLoans);
    setIsLoading(false);
  };

  const handleReturn = (loan: StudentInstrument) => {
    if (window.confirm('Confirmer le retour de cet instrument ?')) {
      const returnDate = new Date();
      StudentInstrumentService.returnLoan(loan.id, returnDate, loan.condition, loan.notes);
      loadLoans();
      onReturn?.(loan);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <i className="fas fa-spinner fa-spin text-primary-500 text-2xl" />
      </div>
    );
  }

  if (loans.length === 0) {
    return (
      <EmptyState
        icon="fa-music"
        title="Aucun prêt trouvé"
        description={
          showActiveOnly
            ? 'Aucun prêt actif pour le moment'
            : 'Aucun prêt enregistré'
        }
        variant="card"
      />
    );
  }

  return (
    <div className="space-y-4">
      {loans.map((loan) => {
        const isActive = !loan.returnDate;
        const assignedDate = new Date(loan.assignedDate);
        const returnDate = loan.returnDate ? new Date(loan.returnDate) : null;

        return (
          <div
            key={loan.id}
            className={`bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow cursor-pointer ${
              !isActive ? 'opacity-75' : ''
            }`}
            onClick={() => onLoanClick?.(loan)}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4 flex-1">
                {/* Icône de l'instrument */}
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <i
                    className={`${getInstrumentIconClass(loan.instrument.icon)} ${loan.instrument.icon} text-primary-600 text-xl`}
                  />
                </div>

                {/* Informations */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{loan.instrument.name}</h3>
                    {isActive ? (
                      <Badge variant="success" size="sm">
                        Actif
                      </Badge>
                    ) : (
                      <Badge variant="gray" size="sm">
                        Retourné
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-1 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <i className="fas fa-user text-gray-400" />
                      <span>
                        {students[loan.studentId]
                          ? `${students[loan.studentId].firstName} ${students[loan.studentId].lastName}`
                          : loan.studentId}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <i className="fas fa-calendar text-gray-400" />
                      <span>Prêté le {formatDate(assignedDate)}</span>
                    </div>
                    {returnDate && (
                      <div className="flex items-center gap-2">
                        <i className="fas fa-check-circle text-gray-400" />
                        <span>Retourné le {formatDate(returnDate)}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <i className="fas fa-info-circle text-gray-400" />
                      <span>État : {loan.condition}</span>
                    </div>
                  </div>

                  {loan.notes && (
                    <div className="mt-2 text-sm text-gray-500 italic">{loan.notes}</div>
                  )}
                </div>
              </div>

              {/* Actions */}
              {isActive && onReturn && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    icon="fa-undo"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReturn(loan);
                    }}
                  >
                    Retour
                  </Button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

