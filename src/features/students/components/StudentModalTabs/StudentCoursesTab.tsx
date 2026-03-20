import { Student } from '../../../../shared/types';
import { Table } from '../../../../shared/components/Table';
import { Course } from '../../../../shared/types/course';

interface StudentCoursesTabProps {
  student: Student;
  editable?: boolean;
}

export default function StudentCoursesTab({ student }: StudentCoursesTabProps) {
  // Récupérer les cours de l'élève
  const courses = student.courses || [];

  const dayLabels = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

  const columns = [
    {
      key: 'title',
      label: 'Cours',
      render: (course: Course) => (
        <span className="font-medium">{course.title}</span>
      ),
    },
    {
      key: 'teacher',
      label: 'Enseignant',
      render: (course: Course) => course.teacher ? `${course.teacher.firstName} ${course.teacher.lastName}` : '-',
    },
    {
      key: 'level',
      label: 'Niveau',
      render: (course: Course) => course.level || '-',
    },
    {
      key: 'instrument',
      label: 'Instrument',
      render: (course: Course) => course.instrument?.name || '-',
    },
    {
      key: 'room',
      label: 'Salle',
      render: (course: Course) => course.room?.name || '-',
    },
    {
      key: 'schedule',
      label: 'Horaire',
      render: (course: Course) => {
        if (course.schedule) {
          const dayLabel = dayLabels[course.schedule.dayOfWeek] || '';
          return `${dayLabel} ${course.schedule.startTime || ''}`;
        }
        return '-';
      },
    },
  ];

  if (courses.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <i className="fas fa-book text-4xl mb-3 opacity-50" />
        <p>Aucun cours trouvé</p>
      </div>
    );
  }

  return (
    <div>
      <Table
        columns={columns}
        data={courses}
        emptyMessage="Aucun cours trouvé"
      />
    </div>
  );
}

