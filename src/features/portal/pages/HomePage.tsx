import { Layout } from '../../../shared/components/Layout';
import { Announcement, Student } from '../../../shared/types';

// Données mockées - à remplacer par des appels API
const mockAnnouncements: Announcement[] = [
  {
    id: '1',
    title: 'Bienvenue',
    content: 'Bienvenue sur votre espace Imuse,',
    priority: 'high',
    startDate: new Date(),
    targetAudience: 'all',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    title: 'Réinscriptions',
    content: 'Les réinscriptions se dérouleront du 02 au 22 Juin 2025.',
    priority: 'high',
    startDate: new Date(),
    targetAudience: 'all',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '3',
    title: 'Rendez-vous avec le Directeur',
    content: 'Pour toute demande ou conseil d\'orientation, il est possible de rencontrer le Directeur, en fixant un rdv auprès de Cindy Coulat à l\'adresse mail : ccoulat@ville-gradignan.fr',
    priority: 'medium',
    startDate: new Date(),
    targetAudience: 'all',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '4',
    title: 'Portes ouvertes',
    content: 'Les portes ouvertes auront lieu le mercredi 18 juin, de 16h30 à 19h00 à Mandavit.',
    priority: 'medium',
    startDate: new Date(),
    targetAudience: 'all',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '5',
    title: 'Pique-musical',
    content: 'Le pique-musical se déroulera le vendredi 27 juin à partir de 18h00 à Mandavit.',
    priority: 'medium',
    startDate: new Date(),
    targetAudience: 'all',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const mockStudents: Student[] = [
  {
    id: '1',
    studentId: 'ST001',
    firstName: 'Paul',
    lastName: 'AGOSTINI VAISSIER',
    email: 'paul@example.com',
    password: '',
    role: 'student' as any,
    isActive: true,
    dateOfBirth: new Date('2018-11-28'),
    enrollmentDate: new Date(),
    status: 'active' as any,
    currentLevel: 'beginner' as any,
    instruments: [],
    enrollments: [],
    payments: [],
    courses: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export default function HomePage() {
  const user = {
    firstName: 'Julien',
    lastName: 'VAISSIER',
    role: 'parent',
  };

  return (
    <Layout user={user}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Panneau Elèves */}
        <div className="lg:col-span-1">
          <div className="bg-info-600 rounded-lg p-6 text-white shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <i className="fas fa-users text-2xl" />
              <h2 className="text-xl font-semibold">Elèves</h2>
            </div>
            <div className="bg-white rounded-lg p-4 text-gray-900">
              {mockStudents.map((student) => (
                <div key={student.id} className="font-medium">
                  {student.lastName} {student.firstName}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Annonces */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Annonces</h2>
            <div className="space-y-4">
              {mockAnnouncements.map((announcement) => (
                <div
                  key={announcement.id}
                  className="border-l-4 border-info-500 pl-4 py-2"
                >
                  <h3 className="font-semibold text-gray-900 mb-1">
                    {announcement.title}
                  </h3>
                  <p className="text-gray-700">{announcement.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

