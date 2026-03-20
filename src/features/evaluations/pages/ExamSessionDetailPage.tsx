import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ExamSession, Evaluation } from '../../../shared/types';
import { ExamSessionService, EvaluationService } from '../services/evaluationService';
import { EvaluationForm } from '../components/EvaluationForm';
import { JuryManager } from '../components/JuryManager';
import { ReportCardService } from '../services/reportCardService';
import { Button } from '../../../shared/components/Button';
import { PageHeaderWithBack } from '../../../shared/components/PageHeaderWithBack';
import { Table } from '../../../shared/components/Table';
import { Badge } from '../../../shared/components/Badge';
import { Tabs } from '../../../shared/components/Tabs';
import { Card } from '../../../shared/components/Card';
import { useToast } from '../../../shared/components/Toast';
import { useAuthStore } from '../../../shared/store/authStore';
import { format } from 'date-fns';

export default function ExamSessionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuthStore();
  const [session, setSession] = useState<ExamSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEvaluationFormOpen, setIsEvaluationFormOpen] = useState(false);
  const [isJuryManagerOpen, setIsJuryManagerOpen] = useState(false);
  const [selectedEvaluation, setSelectedEvaluation] = useState<Evaluation | undefined>();

  useEffect(() => {
    if (id) {
      loadSession();
    }
  }, [id]);

  const loadSession = () => {
    if (!id) return;
    setIsLoading(true);
    const data = ExamSessionService.getById(id);
    setSession(data);
    setIsLoading(false);
  };

  const handlePublishResults = () => {
    if (!id) return;
    ExamSessionService.update(id, { resultsPublished: true });
    toast.success('Résultats publiés');
    loadSession();
  };

  const handleGenerateReportCard = (studentId: string, semester: number) => {
    if (!session) return;
    try {
      const reportCard = ReportCardService.generateReportCard(
        studentId,
        session.academicYear,
        semester,
        user?.id || 'system'
      );
      ReportCardService.exportToPDF(reportCard.id);
      toast.success('Bulletin généré');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la génération du bulletin';
      toast.error(errorMessage);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <i className="fas fa-spinner fa-spin text-primary-500 text-4xl" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="text-center py-12">
        <i className="fas fa-exclamation-circle text-4xl text-gray-400 mb-4" />
        <p className="text-gray-600">Session d'examen introuvable</p>
        <Button variant="outline" onClick={() => navigate('/evaluations/sessions')} className="mt-4">
          Retour aux sessions
        </Button>
      </div>
    );
  }

  const evaluationColumns = [
    {
      key: 'student',
      label: 'Élève',
      render: (eval: Evaluation) => (
        <span>{eval.student.firstName} {eval.student.lastName}</span>
      ),
    },
    {
      key: 'course',
      label: 'Cours',
      render: (eval: Evaluation) => <span>{eval.course.title}</span>,
    },
    {
      key: 'date',
      label: 'Date',
      render: (eval: Evaluation) => (
        <span>{format(new Date(eval.date), 'dd/MM/yyyy')}</span>
      ),
    },
    {
      key: 'grade',
      label: 'Note',
      render: (eval: Evaluation) => (
        <span className="font-semibold">{eval.grade}/20</span>
      ),
    },
    {
      key: 'teacher',
      label: 'Professeur',
      render: (eval: Evaluation) => (
        <span>{eval.teacher.firstName} {eval.teacher.lastName}</span>
      ),
    },
  ];

  const tabs = [
    {
      id: 'info',
      label: 'Informations',
      icon: 'fa-info-circle',
    },
    {
      id: 'evaluations',
      label: 'Évaluations',
      icon: 'fa-clipboard-list',
      badge: session.evaluations.length,
    },
    {
      id: 'juries',
      label: 'Jurys',
      icon: 'fa-users',
      badge: session.juries.length,
    },
  ];

  return (
    <div>
      <PageHeaderWithBack
        title={session.name}
        description={`Session d'examen - ${session.academicYear}`}
        onBack={() => navigate('/evaluations/sessions')}
        actions={
          <div className="flex gap-2">
            {!session.resultsPublished && (
              <Button
                variant="primary"
                onClick={handlePublishResults}
                icon="fa-check"
              >
                Publier les résultats
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => setIsJuryManagerOpen(true)}
              icon="fa-users"
            >
              Gérer les jurys
            </Button>
          </div>
        }
      />

      <div className="mt-6">
        <Tabs
          tabs={tabs}
          defaultTab="info"
          renderContent={(activeTab) => {
            switch (activeTab) {
              case 'info':
                return (
                  <div className="space-y-6">
                    <Card>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h3 className="font-semibold text-gray-900 mb-4">Informations générales</h3>
                          <div className="space-y-3">
                            <div>
                              <span className="text-sm text-gray-600">Période :</span>
                              <p className="font-medium">
                                {format(new Date(session.startDate), 'dd MMMM yyyy')} -{' '}
                                {format(new Date(session.endDate), 'dd MMMM yyyy')}
                              </p>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">Date limite d'inscription :</span>
                              <p className="font-medium">
                                {format(new Date(session.registrationDeadline), 'dd MMMM yyyy')}
                              </p>
                            </div>
                            {session.room && (
                              <div>
                                <span className="text-sm text-gray-600">Salle :</span>
                                <p className="font-medium">{session.room.name}</p>
                              </div>
                            )}
                            <div>
                              <span className="text-sm text-gray-600">Statut :</span>
                              <div className="flex gap-2 mt-1">
                                {session.isActive ? (
                                  <Badge variant="success" size="sm">Active</Badge>
                                ) : (
                                  <Badge variant="secondary" size="sm">Inactive</Badge>
                                )}
                                {session.resultsPublished && (
                                  <Badge variant="info" size="sm">Résultats publiés</Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                        {session.description && (
                          <div>
                            <h3 className="font-semibold text-gray-900 mb-4">Description</h3>
                            <p className="text-gray-700">{session.description}</p>
                          </div>
                        )}
                      </div>
                    </Card>

                    {session.notes && (
                      <Card>
                        <h3 className="font-semibold text-gray-900 mb-3">Notes internes</h3>
                        <p className="text-gray-700">{session.notes}</p>
                      </Card>
                    )}
                  </div>
                );

              case 'evaluations':
                return (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="font-semibold text-gray-900">
                        Évaluations ({session.evaluations.length})
                      </h3>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          setSelectedEvaluation(undefined);
                          setIsEvaluationFormOpen(true);
                        }}
                        icon="fa-plus"
                      >
                        Ajouter une évaluation
                      </Button>
                    </div>

                    {session.evaluations.length === 0 ? (
                      <Card>
                        <div className="text-center py-8 text-gray-500">
                          <i className="fas fa-clipboard-list text-4xl mb-4 text-gray-400" />
                          <p>Aucune évaluation pour cette session</p>
                        </div>
                      </Card>
                    ) : (
                      <Table
                        data={session.evaluations}
                        columns={evaluationColumns}
                        emptyMessage="Aucune évaluation"
                        onRowClick={(eval) => {
                          setSelectedEvaluation(eval);
                          setIsEvaluationFormOpen(true);
                        }}
                      />
                    )}
                  </div>
                );

              case 'juries':
                return (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="font-semibold text-gray-900">
                        Membres du jury ({session.juries.length})
                      </h3>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setIsJuryManagerOpen(true)}
                        icon="fa-users"
                      >
                        Gérer les jurys
                      </Button>
                    </div>

                    {session.juries.length === 0 ? (
                      <Card>
                        <div className="text-center py-8 text-gray-500">
                          <i className="fas fa-users text-4xl mb-4 text-gray-400" />
                          <p>Aucun membre dans le jury</p>
                        </div>
                      </Card>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {session.juries.map((jury) => (
                          <Card key={jury.id}>
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-semibold text-gray-900">
                                  {jury.teacher.firstName} {jury.teacher.lastName}
                                </p>
                                <div className="flex gap-2 mt-2">
                                  {jury.isPresident && (
                                    <Badge variant="success" size="sm">Président</Badge>
                                  )}
                                  <Badge variant="info" size="sm">
                                    {jury.role === 'president' ? 'Président' : 
                                     jury.role === 'member' ? 'Membre' : 'Observateur'}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                );

              default:
                return null;
            }
          }}
        />
      </div>

      <EvaluationForm
        isOpen={isEvaluationFormOpen}
        onClose={() => {
          setIsEvaluationFormOpen(false);
          setSelectedEvaluation(undefined);
        }}
        evaluation={selectedEvaluation}
        examSessionId={session.id}
        onSuccess={() => {
          loadSession();
          setIsEvaluationFormOpen(false);
          setSelectedEvaluation(undefined);
        }}
      />

      {id && (
        <JuryManager
          isOpen={isJuryManagerOpen}
          onClose={() => setIsJuryManagerOpen(false)}
          examSessionId={id}
          onSuccess={() => {
            loadSession();
            setIsJuryManagerOpen(false);
          }}
        />
      )}
    </div>
  );
}

