import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Layout } from '../../../shared/components/Layout';
import { Table } from '../../../shared/components/Table';
import StudentSubNav from '../components/StudentSubNav';
import { StudentCourse } from '../../../shared/types/portal';

// Données mockées
const mockCourses: StudentCourse[] = [
  {
    id: '1',
    courseName: 'Cornemuse',
    teacher: 'VIANNAIS Quentin',
    cycle: '1°année',
    room: '03 (Mandavit)',
    day: 'Jeudi',
    time: '17:15',
    duration: '00:30',
  },
  {
    id: '2',
    courseName: 'FM Culture Musique Traditionnelle débutant',
    teacher: 'VIANNAIS Quentin',
    cycle: '1°année',
    room: '01 (Mandavit)',
    day: 'Mercredi',
    time: '17:45',
    duration: '00:45',
  },
];

export default function StudentCoursesPage() {
  const { id } = useParams<{ id: string }>();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCourses = mockCourses.filter((course) =>
    course.courseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    course.teacher.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns = [
    {
      key: 'courseName',
      label: 'Cours',
      render: (course: StudentCourse) => (
        <span className="font-medium">{course.courseName}</span>
      ),
    },
    {
      key: 'ha',
      label: 'Ha',
      render: () => <input type="checkbox" />,
    },
    {
      key: 'teacher',
      label: 'Enseignant',
      render: (course: StudentCourse) => course.teacher,
    },
    {
      key: 'cycle',
      label: 'Cycle',
      render: (course: StudentCourse) => course.cycle,
    },
    {
      key: 'room',
      label: 'Salle',
      render: (course: StudentCourse) => course.room,
    },
    {
      key: 'day',
      label: 'Jour',
      render: (course: StudentCourse) => course.day,
    },
    {
      key: 'time',
      label: 'Heure de passage',
      render: (course: StudentCourse) => course.time,
    },
    {
      key: 'duration',
      label: 'Durée',
      render: (course: StudentCourse) => course.duration,
      sortable: true,
    },
  ];

  const user = {
    firstName: 'Julien',
    lastName: 'VAISSIER',
    role: 'parent',
  };

  if (!id) return null;

  return (
    <Layout user={user}>
      <div className="mb-4">
        <select className="px-4 py-2 border border-gray-300 rounded-lg">
          <option>AGOSTINI VAISSIER Paul</option>
        </select>
      </div>

      <StudentSubNav studentId={id} />

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <Table
          columns={columns}
          data={filteredCourses}
          searchable
          searchPlaceholder="Rechercher un cours..."
          onSearch={setSearchQuery}
          emptyMessage="Aucun cours trouvé"
        />
      </div>
    </Layout>
  );
}

