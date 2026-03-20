import { Student } from '../../../../shared/types';
import { Table } from '../../../../shared/components/Table';
import { Enrollment } from '../../../../shared/types/enrollment';
import { Course } from '../../../../shared/types/course';
import { CourseService } from '../../../../features/planning/services/courseService';

interface StudentHistoryTabProps {
  student: Student;
  editable?: boolean;
}

interface HistoryItem {
  id: string;
  year: string;
  department: string;
  class: string;
  cycle: string;
  teacher: string;
}

export default function StudentHistoryTab({ student }: StudentHistoryTabProps) {
  // Utiliser les inscriptions comme historique
  const enrollments = student.enrollments || [];
  const allCourses = CourseService.getAll();

  // Transformer les inscriptions en format historique
  const historyData: HistoryItem[] = enrollments.map((enrollment: Enrollment) => {
    // Utiliser academicYear pour l'année
    const year = enrollment.academicYear || '-';
    
    // Essayer de récupérer le premier cours associé
    const courseId = enrollment.courses && enrollment.courses.length > 0 ? enrollment.courses[0] : null;
    const course = courseId ? allCourses.find((c: Course) => c.id === courseId) : null;

    return {
      id: enrollment.id,
      year,
      department: course?.instrument?.name || '-',
      class: course?.title || '-',
      cycle: course?.level || '-',
      teacher: course?.teacher 
        ? `${course.teacher.firstName} ${course.teacher.lastName}`
        : '-',
    };
  });

  const columns = [
    {
      key: 'year',
      label: 'Année',
      render: (item: HistoryItem) => item.year,
    },
    {
      key: 'department',
      label: 'Département',
      render: (item: HistoryItem) => item.department,
    },
    {
      key: 'class',
      label: 'Classe',
      render: (item: HistoryItem) => item.class,
    },
    {
      key: 'cycle',
      label: 'Cycle',
      render: (item: HistoryItem) => item.cycle || '-',
    },
    {
      key: 'teacher',
      label: 'Enseignant',
      render: (item: HistoryItem) => item.teacher,
    },
  ];

  if (historyData.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <i className="fas fa-history text-4xl mb-3 opacity-50" />
        <p>Aucun historique trouvé</p>
      </div>
    );
  }

  return (
    <div>
      <Table
        columns={columns}
        data={historyData}
        emptyMessage="Aucun historique trouvé"
      />
    </div>
  );
}

