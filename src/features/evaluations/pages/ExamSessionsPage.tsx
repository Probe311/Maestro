import { useState, useEffect } from 'react';
import { ExamSession } from '../../../shared/types';
import { ExamSessionService } from '../services/evaluationService';
import { ExamSessionForm } from '../components/ExamSessionForm';
import { Button } from '../../../shared/components/Button';
import { SearchBar } from '../../../shared/components/SearchBar';
import { PageHeader } from '../../../shared/components/PageHeader';
import { Table } from '../../../shared/components/Table';
import { Badge } from '../../../shared/components/Badge';
import { useToast } from '../../../shared/components/Toast';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

export default function ExamSessionsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [sessions, setSessions] = useState<ExamSession[]>([]);
  const [filteredSessions, setFilteredSessions] = useState<ExamSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<ExamSession | undefined>();
  const [filterYear, setFilterYear] = useState<string>('');

  useEffect(() => {
    loadSessions();
  }, []);

  useEffect(() => {
    filterSessions();
  }, [sessions, searchQuery, filterYear]);

  const loadSessions = () => {
    setIsLoading(true);
    const data = ExamSessionService.getAll();
    setSessions(data);
    setIsLoading(false);
  };

  const filterSessions = () => {
    let filtered = sessions;

    if (searchQuery) {
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.academicYear.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterYear) {
      filtered = filtered.filter(s => s.academicYear === filterYear);
    }

    setFilteredSessions(filtered);
  };

  const handleDelete = (sessionId: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette session d\'examen ?')) {
      ExamSessionService.delete(sessionId);
      toast.success('Session supprimée');
      loadSessions();
    }
  };

  const handlePublishResults = (sessionId: string) => {
    const session = ExamSessionService.getById(sessionId);
    if (session) {
      ExamSessionService.update(sessionId, { resultsPublished: true });
      toast.success('Résultats publiés');
      loadSessions();
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Nom',
      render: (session: ExamSession) => (
        <span className="font-semibold">{session.name}</span>
      ),
    },
    {
      key: 'academicYear',
      label: 'Année académique',
      render: (session: ExamSession) => <span>{session.academicYear}</span>,
    },
    {
      key: 'dates',
      label: 'Période',
      render: (session: ExamSession) => (
        <span>
          {format(new Date(session.startDate), 'dd/MM/yyyy')} -{' '}
          {format(new Date(session.endDate), 'dd/MM/yyyy')}
        </span>
      ),
    },
    {
      key: 'evaluations',
      label: 'Évaluations',
      render: (session: ExamSession) => (
        <span>{session.evaluations.length}</span>
      ),
    },
    {
      key: 'juries',
      label: 'Jurys',
      render: (session: ExamSession) => (
        <span>{session.juries.length}</span>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      render: (session: ExamSession) => (
        <div className="flex gap-2">
          {session.isActive ? (
            <Badge variant="success" size="sm">Active</Badge>
          ) : (
            <Badge variant="secondary" size="sm">Inactive</Badge>
          )}
          {session.resultsPublished && (
            <Badge variant="info" size="sm">Résultats publiés</Badge>
          )}
        </div>
      ),
    },
  ];

  const availableYears = Array.from(
    new Set(sessions.map(s => s.academicYear))
  ).sort().reverse();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <i className="fas fa-spinner fa-spin text-primary-500 text-4xl" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Sessions d'examen"
        description="Gestion des sessions d'examen et des jurys"
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setSelectedSession(undefined);
              setIsFormOpen(true);
            }}
            icon="fa-plus"
          >
            Nouvelle session
          </Button>
        }
      />

      <div className="mt-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 max-w-md">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Rechercher une session..."
            />
          </div>
          <div className="w-48">
            <select
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="input"
            >
              <option value="">Toutes les années</option>
              {availableYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>

        <Table
          data={filteredSessions}
          columns={columns}
          emptyMessage="Aucune session d'examen trouvée"
          actions={(session) => (
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/evaluations/sessions/${session.id}`);
                }}
                icon="fa-eye"
              >
                Voir
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedSession(session);
                  setIsFormOpen(true);
                }}
                icon="fa-edit"
              >
                Modifier
              </Button>
              {!session.resultsPublished && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePublishResults(session.id);
                  }}
                  icon="fa-check"
                  className="text-success-600"
                >
                  Publier
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(session.id);
                }}
                icon="fa-trash"
                className="text-error-600"
              >
                Supprimer
              </Button>
            </div>
          )}
          onRowClick={(session) => {
            navigate(`/evaluations/sessions/${session.id}`);
          }}
        />
      </div>

      <ExamSessionForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setSelectedSession(undefined);
        }}
        examSession={selectedSession}
        onSuccess={() => {
          loadSessions();
          setIsFormOpen(false);
          setSelectedSession(undefined);
        }}
      />
    </div>
  );
}
