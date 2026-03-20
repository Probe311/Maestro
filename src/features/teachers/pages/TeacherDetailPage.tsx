import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Teacher, Instrument, Document, Lesson, Course } from '../../../shared/types';
import { TeacherService } from '../services/teacherService';
import { InstrumentService } from '../../instruments/services/instrumentService';
import { DocumentService } from '../../documents/services/documentService';
import { CourseService } from '../../planning/services/courseService';
import { LessonService } from '../../planning/services/lessonService';
import { ROUTES } from '../../../shared/constants/routes';
import { Button, Badge, Modal, Tabs, Table, LoadingState, StatItem, DetailSection, InfoItem } from '../../../shared/components';
import TeacherForm from '../components/TeacherForm/TeacherForm';
import TeacherInstrumentsTab from '../components/TeacherModalTabs/TeacherInstrumentsTab';
import AbsenceList from '../../planning/components/AbsenceList';
import { ContractType, Responsibility } from '../../../shared/types';

const contractLabels: Record<ContractType, string> = {
  [ContractType.PERMANENT]: 'Permanent',
  [ContractType.TEMPORARY]: 'Temporaire',
  [ContractType.PART_TIME]: 'Temps partiel',
  [ContractType.VOLUNTEER]: 'Bénévole',
};

export default function TeacherDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('identite');
  const [documents, setDocuments] = useState<Document[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [isAddingResponsibility, setIsAddingResponsibility] = useState(false);
  const [newResponsibility, setNewResponsibility] = useState({
    title: '',
    description: '',
    startDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    let isMounted = true;
    
    if (id) {
      const data = TeacherService.getById(id);
      if (isMounted) {
        setTeacher(data);
        setIsLoading(false);
        
        // Charger les documents, cours et leçons du professeur
        if (data) {
          const teacherDocs = DocumentService.getAll().filter(
            (doc) => doc.category === 'teacher' && doc.accessRights && doc.accessRights.some(
              (access) => access.userId === data.id || access.role === 'teacher'
            )
          );
          setDocuments(teacherDocs);
          
          const teacherCourses = CourseService.getByTeacherId(data.id);
          setCourses(teacherCourses);
          
          const teacherLessons = LessonService.getByTeacherId(data.id);
          setLessons(teacherLessons);
        }
      }
    }
    
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleDelete = () => {
    if (teacher && window.confirm('Êtes-vous sûr de vouloir supprimer ce professeur ?')) {
      TeacherService.delete(teacher.id);
      navigate(ROUTES.TEACHERS);
    }
  };

  const handleEditSubmit = () => {
    setIsEditOpen(false);
    if (id) {
      const updated = TeacherService.getById(id);
      setTeacher(updated);
    }
  };

  // Fonctions de rendu des onglets
  const renderIdentityTab = (teacher: Teacher, instruments: Instrument[]) => (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Informations personnelles */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations personnelles</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-600 mb-1">Email</div>
                <div className="flex items-center gap-2">
                  <i className="fas fa-envelope text-primary-500" />
                  <span className="font-medium">{teacher.email}</span>
                </div>
              </div>
              {teacher.phone && (
                <div>
                  <div className="text-sm text-gray-600 mb-1">Téléphone</div>
                  <div className="flex items-center gap-2">
                    <i className="fas fa-phone text-primary-500" />
                    <span className="font-medium">{teacher.phone}</span>
                  </div>
                </div>
              )}
              <div>
                <div className="text-sm text-gray-600 mb-1">Date d'embauche</div>
                <div className="flex items-center gap-2">
                  <i className="fas fa-calendar text-primary-500" />
                  <span className="font-medium">
                  {teacher.hireDate ? new Date(teacher.hireDate).toLocaleDateString('fr-FR') : '-'}
                  </span>
                </div>
              </div>
              {teacher.address && (
                <div className="md:col-span-2">
                  <div className="text-sm text-gray-600 mb-1">Adresse</div>
                  <div className="flex items-center gap-2">
                    <i className="fas fa-map-marker-alt text-primary-500" />
                    <span className="font-medium">
                      {teacher.address.street}, {teacher.address.postalCode} {teacher.address.city}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Informations professionnelles */}
        <DetailSection title="Informations professionnelles">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-600 mb-2">Type de contrat</div>
                <Badge variant="info">{contractLabels[teacher.contractType]}</Badge>
              </div>
              {teacher.workingHours?.weeklyHours !== undefined && (
              <InfoItem
                label="Heures par semaine"
                value={`${teacher.workingHours.weeklyHours}h`}
                icon="fa-clock"
              />
              )}
              {teacher.hourlyRate && (
              <InfoItem
                label="Taux horaire"
                value={`${teacher.hourlyRate}€/h`}
                icon="fa-euro-sign"
              />
            )}
          </div>
        </DetailSection>

      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        {/* Statistiques */}
        <DetailSection title="Statistiques">
          <div className="space-y-4">
            <StatItem
              label="Cours enseignés"
              value={teacher.courses?.length ?? 0}
            />
            <StatItem
              label="Instruments"
              value={instruments.length}
            />
            <StatItem
              label="Absences"
              value={teacher.absences?.length ?? 0}
            />
          </div>
        </DetailSection>
                  </div>
                </div>
  );

  const renderInstrumentsTab = (_teacher: Teacher) => {
    if (!teacher) return null;
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <TeacherInstrumentsTab teacher={teacher} editable={false} />
      </div>
    );
  };

  const renderCoursesTab = (_teacher: Teacher) => {
    const courseColumns = [
      {
        key: 'title',
        label: 'Cours',
        render: (course: Course) => (
          <span className="font-medium">{course.title}</span>
        ),
      },
      {
        key: 'instrument',
        label: 'Instrument',
        render: (course: Course) => course.instrument?.name || '-',
      },
      {
        key: 'type',
        label: 'Type',
        render: (course: Course) => (
          <Badge variant="info">
            {course.type === 'individual' ? 'Individuel' : course.type === 'group' ? 'Collectif' : course.type}
          </Badge>
        ),
      },
      {
        key: 'level',
        label: 'Niveau',
        render: (course: Course) => course.level,
      },
      {
        key: 'schedule',
        label: 'Horaire',
        render: (course: Course) => {
          const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
          return `${days[course.schedule.dayOfWeek]} ${course.schedule.startTime} - ${course.schedule.endTime}`;
        },
      },
      {
        key: 'students',
        label: 'Élèves',
        render: (course: Course) => `${course.currentStudents}/${course.maxStudents}`,
      },
      {
        key: 'status',
        label: 'Statut',
        render: (course: Course) => (
          <Badge variant={course.status === 'active' ? 'success' : 'gray'}>
            {course.status}
          </Badge>
        ),
      },
    ];

    return (
      <div className="bg-white rounded-lg shadow p-6">
        <Table
          columns={courseColumns}
          data={courses}
          emptyMessage="Aucun cours enseigné"
        />
      </div>
    );
  };

  const renderAbsencesTab = (_teacher: Teacher) => {
    if (!teacher) return null;
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <AbsenceList userId={teacher.id} />
      </div>
    );
  };

  const renderScheduleTab = (_teacher: Teacher) => {
    // Créer un planning à partir des cours
    const scheduleData = courses.flatMap((course) => {
      const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
      return {
        day: days[course.schedule.dayOfWeek],
        time: `${course.schedule.startTime} - ${course.schedule.endTime}`,
        course: course.title,
        instrument: course.instrument?.name || '-',
        room: course.room?.name || '-',
        type: course.type,
      };
    });

    const scheduleColumns = [
      {
        key: 'day',
        label: 'Jour',
        render: (item: typeof scheduleData[0]) => (
          <span className="font-medium">{item.day}</span>
        ),
      },
      {
        key: 'time',
        label: 'Horaire',
        render: (item: typeof scheduleData[0]) => item.time,
      },
      {
        key: 'course',
        label: 'Cours',
        render: (item: typeof scheduleData[0]) => (
          <span className="font-medium">{item.course}</span>
        ),
      },
      {
        key: 'instrument',
        label: 'Instrument',
        render: (item: typeof scheduleData[0]) => item.instrument,
      },
      {
        key: 'type',
        label: 'Type',
        render: (item: typeof scheduleData[0]) => (
          <Badge variant="info">
            {item.type === 'individual' ? 'Individuel' : item.type === 'group' ? 'Collectif' : item.type}
          </Badge>
        ),
      },
      {
        key: 'room',
        label: 'Salle',
        render: (item: typeof scheduleData[0]) => item.room,
      },
    ];

    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Planning hebdomadaire</h3>
          <p className="text-sm text-gray-600">
            Vue d'ensemble des cours récurrents du professeur
          </p>
        </div>
        <Table
          columns={scheduleColumns}
          data={scheduleData}
          emptyMessage="Aucun planning disponible"
        />
      </div>
    );
  };

  const renderHoursTrackingTab = (teacher: Teacher) => {
    // Calculer les heures planifiées à partir des leçons
    const now = new Date();
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const monthlyLessons = lessons.filter((lesson) => {
      const lessonDate = new Date(lesson.date);
      return lessonDate >= currentMonth && lessonDate <= nextMonth;
    });

    // Calculer les heures totales
    const calculateHours = (lessonsList: Lesson[]): number => {
      return lessonsList.reduce((total, lesson) => {
        const start = lesson.startTime.split(':').map(Number);
        const end = lesson.endTime.split(':').map(Number);
        const startMinutes = start[0] * 60 + start[1];
        const endMinutes = end[0] * 60 + end[1];
        const durationMinutes = endMinutes - startMinutes;
        return total + durationMinutes / 60;
      }, 0);
    };

    const totalHours = calculateHours(lessons);
    const monthlyHours = calculateHours(monthlyLessons);
    const weeklyHours = teacher.workingHours?.weeklyHours || 0;
    const averageWeeklyHours = totalHours > 0 ? (totalHours / Math.max(1, Math.floor((now.getTime() - (teacher.hireDate ? new Date(teacher.hireDate).getTime() : now.getTime())) / (7 * 24 * 60 * 60 * 1000)))) : 0;

    return (
      <div className="space-y-6">
        {/* Statistiques générales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Heures planifiées (total)</div>
            <div className="text-2xl font-bold text-gray-900">{totalHours.toFixed(1)}h</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Heures ce mois</div>
            <div className="text-2xl font-bold text-primary-600">{monthlyHours.toFixed(1)}h</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Heures/semaine (contrat)</div>
            <div className="text-2xl font-bold text-gray-900">{weeklyHours}h</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Moyenne hebdomadaire</div>
            <div className="text-2xl font-bold text-gray-900">{averageWeeklyHours.toFixed(1)}h</div>
            </div>
          </div>

        {/* Détails par cours */}
          <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Détails par cours</h3>
          {courses.length > 0 ? (
            <div className="space-y-4">
              {courses.map((course) => {
                const courseLessons = lessons.filter((l) => l.courseId === course.id);
                const courseHours = calculateHours(courseLessons);
                return (
                  <div key={course.id} className="border-b border-gray-200 pb-4 last:border-0">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900">{course.title}</div>
                        <div className="text-sm text-gray-600">{course.instrument?.name}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900">{courseHours.toFixed(1)}h</div>
                        <div className="text-sm text-gray-600">{courseLessons.length} leçons</div>
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>
            ) : (
            <p className="text-gray-500">Aucun cours assigné</p>
            )}
          </div>
      </div>
    );
  };

  const handleAddResponsibility = () => {
    if (!teacher || !newResponsibility.title.trim()) return;

    const responsibility: Responsibility = {
      id: Math.random().toString(36).substring(2, 15),
      title: newResponsibility.title,
      description: newResponsibility.description,
      startDate: new Date(newResponsibility.startDate),
    };

    const updated = TeacherService.update(teacher.id, {
      responsibilities: [...(teacher.responsibilities || []), responsibility],
    });

    if (updated) {
      setTeacher(updated);
      setNewResponsibility({ title: '', description: '', startDate: new Date().toISOString().split('T')[0] });
      setIsAddingResponsibility(false);
    }
  };

  const handleDeleteResponsibility = (responsibilityId: string) => {
    if (!teacher) return;
    
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette responsabilité ?')) {
      const updated = TeacherService.update(teacher.id, {
        responsibilities: (teacher.responsibilities || []).filter((r) => r.id !== responsibilityId),
      });

      if (updated) {
        setTeacher(updated);
      }
    }
  };

  const renderResponsibilitiesTab = (teacher: Teacher) => {

    return (
      <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Responsabilités actuelles</h3>
            <Button
              variant="primary"
              icon="fa-plus"
              size="sm"
              onClick={() => setIsAddingResponsibility(true)}
            >
              Ajouter
            </Button>
          </div>

          {isAddingResponsibility && (
            <div className="border border-gray-200 rounded-lg p-4 mb-4 bg-gray-50">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Titre <span className="text-error-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newResponsibility.title}
                    onChange={(e) => setNewResponsibility({ ...newResponsibility, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Ex: Coordinateur pédagogique"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={newResponsibility.description}
                    onChange={(e) => setNewResponsibility({ ...newResponsibility, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    rows={3}
                    placeholder="Description de la responsabilité"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date de début</label>
                  <input
                    type="date"
                    value={newResponsibility.startDate}
                    onChange={(e) => setNewResponsibility({ ...newResponsibility, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="primary"
                    onClick={handleAddResponsibility}
                    disabled={!newResponsibility.title.trim()}
                  >
                    Ajouter
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsAddingResponsibility(false);
                      setNewResponsibility({ title: '', description: '', startDate: new Date().toISOString().split('T')[0] });
                    }}
                  >
                    Annuler
                  </Button>
                </div>
              </div>
            </div>
          )}

          {teacher.responsibilities && teacher.responsibilities.length > 0 ? (
            <div className="space-y-3">
                {teacher.responsibilities.map((responsibility) => (
                <div key={responsibility.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{responsibility.title}</div>
                      {responsibility.description && (
                        <div className="text-sm text-gray-600 mt-1">{responsibility.description}</div>
                      )}
                      <div className="text-xs text-gray-500 mt-2">
                        Depuis le {responsibility.startDate ? new Date(responsibility.startDate).toLocaleDateString('fr-FR') : '-'}
                        {responsibility.endDate && ` jusqu'au ${new Date(responsibility.endDate).toLocaleDateString('fr-FR')}`}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      icon="fa-trash"
                      size="sm"
                      onClick={() => handleDeleteResponsibility(responsibility.id)}
                    >
                      Supprimer
                    </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Aucune responsabilité assignée</p>
            )}
          </div>
        </div>
    );
  };

  const renderDocumentsTab = (docs: Document[]) => {
    const documentColumns = [
      {
        key: 'title',
        label: 'Titre',
        render: (doc: Document) => (
          <span className="font-medium">{doc.title}</span>
        ),
      },
      {
        key: 'type',
        label: 'Type',
        render: (doc: Document) => doc.type,
      },
      {
        key: 'uploadedAt',
        label: 'Date d\'upload',
        render: (doc: Document) => new Date(doc.uploadedAt).toLocaleDateString('fr-FR'),
      },
      {
        key: 'fileSize',
        label: 'Taille',
        render: (doc: Document) => {
          const sizeInKB = doc.fileSize ? (doc.fileSize / 1024) : 0;
          return isNaN(sizeInKB) ? '0,00 Ko' : `${sizeInKB.toFixed(2)} Ko`;
        },
      },
      {
        key: 'actions',
        label: 'Actions',
        render: (doc: Document) => (
          <a
            href={doc.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-600 hover:text-primary-900"
          >
            <i className="fas fa-download mr-2" />
            Télécharger
          </a>
        ),
      },
    ];

    return (
          <div className="bg-white rounded-lg shadow p-6">
        <Table
          columns={documentColumns}
          data={docs}
          emptyMessage="Aucun document disponible"
        />
      </div>
    );
  };

  if (isLoading) {
    return <LoadingState text="Chargement du professeur..." size="md" />;
  }

  if (!teacher) {
    return (
      <div className="text-center py-12">
        <i className="fas fa-exclamation-triangle text-gray-300 text-6xl mb-4" />
        <p className="text-gray-600 text-lg mb-4">Professeur introuvable</p>
        <Link to={ROUTES.TEACHERS}>
          <Button variant="primary">Retour à la liste</Button>
        </Link>
              </div>
    );
  }

    const instruments = (teacher.instruments || [])
      .map((id) => {
        const instrument = InstrumentService.getById(id);
        return instrument;
      })
      .filter((instrument): instrument is Instrument => instrument !== null);

  return (
              <div>
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to={ROUTES.TEACHERS}>
              <Button variant="ghost" icon="fa-arrow-left" size="sm">
                Retour
              </Button>
            </Link>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
                {teacher.avatar ? (
                  <img
                    src={teacher.avatar}
                    alt={`${teacher.firstName} ${teacher.lastName}`}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                ) : (
                  <i className="fas fa-chalkboard-teacher text-primary-600 text-3xl" />
                )}
              </div>
              <div>
                <h1 className="text-4xl font-bold mb-2">
                  {teacher.firstName} {teacher.lastName}
                </h1>
                <p className="text-gray-600 text-lg">{teacher.teacherId}</p>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" icon="fa-edit" onClick={() => setIsEditOpen(true)}>
              Modifier
            </Button>
            <Button variant="danger" icon="fa-trash" onClick={handleDelete}>
              Supprimer
            </Button>
          </div>
        </div>
      </div>

      {/* Onglets */}
      <Tabs
        tabs={[
          {
            id: 'identite',
            label: 'Identité',
            icon: 'fa-user',
            content: renderIdentityTab(teacher, instruments),
          },
          {
            id: 'instruments',
            label: 'Instruments',
            icon: 'fa-music',
            content: renderInstrumentsTab(teacher),
          },
          {
            id: 'cours',
            label: 'Cours',
            icon: 'fa-book',
            content: renderCoursesTab(teacher),
          },
          {
            id: 'planning',
            label: 'Planning',
            icon: 'fa-calendar',
            content: renderScheduleTab(teacher),
          },
          {
            id: 'heures',
            label: 'Suivi des heures',
            icon: 'fa-clock',
            content: renderHoursTrackingTab(teacher),
          },
          {
            id: 'responsabilites',
            label: 'Responsabilités',
            icon: 'fa-tasks',
            content: renderResponsibilitiesTab(teacher),
          },
          {
            id: 'absences',
            label: 'Absences',
            icon: 'fa-calendar-times',
            content: renderAbsencesTab(teacher),
          },
          {
            id: 'documents',
            label: 'Documents',
            icon: 'fa-file',
            content: renderDocumentsTab(documents),
          },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {/* Modal d'édition */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Modifier le professeur"
        size="xl"
      >
        <TeacherForm
          teacher={teacher}
          onSubmit={handleEditSubmit}
          onCancel={() => setIsEditOpen(false)}
        />
      </Modal>
    </div>
  );
}

