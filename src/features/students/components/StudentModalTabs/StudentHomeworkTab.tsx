import { Student } from '../../../../shared/types';
import { Table } from '../../../../shared/components/Table';
import { Lesson } from '../../../../shared/types/lesson';
import { format } from 'date-fns';
import { Badge } from '../../../../shared/components/Badge';
import { LessonService } from '../../../planning/services/lessonService';

interface StudentHomeworkTabProps {
  student: Student;
  editable?: boolean;
}

interface HomeworkItem {
  id: string;
  lessonId: string;
  course: string;
  date: Date;
  teacher: string;
  homework: string;
  status: 'pending' | 'completed';
}

export default function StudentHomeworkTab({ student }: StudentHomeworkTabProps) {
  // Récupérer les leçons avec devoirs pour cet élève
  const allLessons = LessonService.getAll();
  const lessonsWithHomework = allLessons.filter(
    (lesson: Lesson) =>
      lesson.homework &&
      lesson.homework.trim() !== '' &&
      lesson.students?.some((s) => s.studentId === student.id)
  );

  // Transformer en format devoirs
  const homeworkItems: HomeworkItem[] = lessonsWithHomework.map((lesson: Lesson) => ({
    id: lesson.id,
    lessonId: lesson.id,
    course: lesson.course?.title || '-',
    date: lesson.date,
    teacher: lesson.teacher ? `${lesson.teacher.firstName} ${lesson.teacher.lastName}` : '-',
    homework: lesson.homework || '',
    status: 'pending', // TODO: Déterminer le statut depuis les données
  }));

  const columns = [
    {
      key: 'course',
      label: 'Cours',
      render: (item: HomeworkItem) => (
        <span className="font-medium">{item.course}</span>
      ),
    },
    {
      key: 'date',
      label: 'Date',
      render: (item: HomeworkItem) => format(item.date, 'dd/MM/yyyy'),
    },
    {
      key: 'teacher',
      label: 'Enseignant',
      render: (item: HomeworkItem) => item.teacher,
    },
    {
      key: 'homework',
      label: 'Devoir',
      render: (item: HomeworkItem) => (
        <span className="text-sm">{item.homework}</span>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      render: (item: HomeworkItem) => (
        <Badge variant={item.status === 'completed' ? 'success' : 'warning'}>
          {item.status === 'completed' ? 'Terminé' : 'En attente'}
        </Badge>
      ),
    },
  ];

  if (homeworkItems.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <i className="fas fa-tasks text-4xl mb-3 opacity-50" />
        <p>Aucun devoir trouvé</p>
      </div>
    );
  }

  return (
    <div>
      <Table
        columns={columns}
        data={homeworkItems}
        emptyMessage="Aucun devoir trouvé"
      />
    </div>
  );
}

