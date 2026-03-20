import { useState, useEffect } from 'react';
import { Evaluation } from '../../../shared/types';
import { EvaluationService } from '../services/evaluationService';
import { EvaluationForm } from '../components/EvaluationForm';
import { Button } from '../../../shared/components/Button';
import { SearchBar } from '../../../shared/components/SearchBar';
import { PageHeader } from '../../../shared/components/PageHeader';
import { Table } from '../../../shared/components/Table';
import { Badge } from '../../../shared/components/Badge';
import { GradeLevel } from '../../../shared/types';
import { useToast } from '../../../shared/components/Toast';

export default function EvaluationsPage() {
  const toast = useToast();
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [filteredEvaluations, setFilteredEvaluations] = useState<Evaluation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedEvaluation, setSelectedEvaluation] = useState<Evaluation | undefined>();

  useEffect(() => {
    loadEvaluations();
  }, []);

  useEffect(() => {
    filterEvaluations();
  }, [evaluations, searchQuery]);

  const loadEvaluations = () => {
    setIsLoading(true);
    const data = EvaluationService.getAll();
    setEvaluations(data);
    setIsLoading(false);
  };

  const filterEvaluations = () => {
    let filtered = evaluations;

    if (searchQuery) {
      filtered = filtered.filter(e =>
        e.student.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.student.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.course.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredEvaluations(filtered);
  };

  const getGradeLevelBadge = (level: GradeLevel) => {
    const variants: Record<GradeLevel, 'success' | 'info' | 'warning' | 'error'> = {
      [GradeLevel.EXCELLENT]: 'success',
      [GradeLevel.VERY_GOOD]: 'info',
      [GradeLevel.GOOD]: 'info',
      [GradeLevel.SATISFACTORY]: 'warning',
      [GradeLevel.INSUFFICIENT]: 'error',
    };

    const labels: Record<GradeLevel, string> = {
      [GradeLevel.EXCELLENT]: 'Excellent',
      [GradeLevel.VERY_GOOD]: 'Très bien',
      [GradeLevel.GOOD]: 'Bien',
      [GradeLevel.SATISFACTORY]: 'Assez bien',
      [GradeLevel.INSUFFICIENT]: 'Insuffisant',
    };

    return <Badge variant={variants[level]}>{labels[level]}</Badge>;
  };

  const columns = [
    {
      key: 'student',
      label: 'Élève',
      render: (evaluation: Evaluation) => (
        <span>{evaluation.student.firstName} {evaluation.student.lastName}</span>
      ),
    },
    {
      key: 'course',
      label: 'Cours',
      render: (evaluation: Evaluation) => <span>{evaluation.course.title}</span>,
    },
    {
      key: 'date',
      label: 'Date',
      render: (evaluation: Evaluation) => (
        <span>{new Date(evaluation.date).toLocaleDateString('fr-FR')}</span>
      ),
    },
    {
      key: 'grade',
      label: 'Note',
      render: (evaluation: Evaluation) => (
        <span className="font-semibold">{evaluation.grade}/20</span>
      ),
    },
    {
      key: 'level',
      label: 'Niveau',
      render: (evaluation: Evaluation) => getGradeLevelBadge(evaluation.gradeLevel),
    },
    {
      key: 'teacher',
      label: 'Professeur',
      render: (evaluation: Evaluation) => (
        <span>{evaluation.teacher.firstName} {evaluation.teacher.lastName}</span>
      ),
    },
  ];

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
        title="Évaluations"
        description="Gestion des évaluations et notes des élèves"
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setSelectedEvaluation(undefined);
              setIsFormOpen(true);
            }}
            icon="fa-plus"
          >
            Nouvelle évaluation
          </Button>
        }
      />

      <div className="mt-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 max-w-md">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Rechercher une évaluation..."
            />
          </div>
        </div>

        <Table
          data={filteredEvaluations}
          columns={columns}
          emptyMessage="Aucune évaluation trouvée"
          onRowClick={(evaluation) => {
            setSelectedEvaluation(evaluation);
            setIsFormOpen(true);
          }}
        />
      </div>

      <EvaluationForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setSelectedEvaluation(undefined);
        }}
        evaluation={selectedEvaluation}
        onSuccess={() => {
          loadEvaluations();
          setIsFormOpen(false);
          setSelectedEvaluation(undefined);
        }}
      />
    </div>
  );
}

