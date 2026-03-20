import { useState, useEffect } from 'react';
import { Evaluation, EvaluationType, SkillEvaluation, Student, Course, Teacher } from '../../../../shared/types';
import { EvaluationService } from '../../services/evaluationService';
import { StudentService } from '../../../students/services/studentService';
import { CourseService } from '../../../planning/services/courseService';
import { TeacherService } from '../../../teachers/services/teacherService';
import { Modal, Button, FormField, Select, NumberInput, Textarea, FormActions } from '../../../../shared/components';
import { useToast } from '../../../../shared/components/Toast';
import { format } from 'date-fns';

export interface EvaluationFormProps {
  isOpen: boolean;
  onClose: () => void;
  evaluation?: Evaluation;
  studentId?: string;
  courseId?: string;
  examSessionId?: string;
  onSuccess?: () => void;
}

const evaluationTypeLabels: Record<EvaluationType, string> = {
  [EvaluationType.EXAM]: 'Examen',
  [EvaluationType.CONTINUOUS]: 'Contrôle continu',
  [EvaluationType.PRACTICAL]: 'Pratique',
  [EvaluationType.THEORETICAL]: 'Théorique',
  [EvaluationType.PERFORMANCE]: 'Prestation',
};

const evaluationTypeOptions = Object.entries(evaluationTypeLabels).map(([value, label]) => ({
  value,
  label,
}));

export default function EvaluationForm({
  isOpen,
  onClose,
  evaluation,
  studentId,
  courseId,
  examSessionId,
  onSuccess,
}: EvaluationFormProps) {
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);

  // État du formulaire
  const [formData, setFormData] = useState({
    studentId: evaluation?.studentId || studentId || '',
    courseId: evaluation?.courseId || courseId || '',
    teacherId: evaluation?.teacherId || '',
    type: evaluation?.type || EvaluationType.CONTINUOUS,
    date: evaluation?.date ? format(new Date(evaluation.date), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
    grade: evaluation?.grade || 0,
    comment: evaluation?.comment || '',
    skills: evaluation?.skills || [] as SkillEvaluation[],
    isFinal: evaluation?.isFinal || false,
    coefficient: evaluation?.coefficient || 1,
    examSessionId: evaluation?.examSessionId || examSessionId || '',
  });

  // Charger les données initiales
  useEffect(() => {
    if (isOpen) {
      loadInitialData();
    }
  }, [isOpen, evaluation]);

  const loadInitialData = () => {
    const allStudents = StudentService.getAll();
    const allCourses = CourseService.getAll();
    const allTeachers = TeacherService.getAll();

    setStudents(allStudents);
    setCourses(allCourses);
    setTeachers(allTeachers);

    // Si un étudiant est présélectionné, charger ses cours
    if (formData.studentId && !formData.courseId) {
      const student = allStudents.find(s => s.id === formData.studentId);
      if (student && student.courses.length > 0) {
        setFormData(prev => ({
          ...prev,
          courseId: student.courses[0].id,
          teacherId: student.courses[0].teacherId,
        }));
      }
    }

    // Si un cours est présélectionné, charger le professeur
    if (formData.courseId && !formData.teacherId) {
      const course = allCourses.find(c => c.id === formData.courseId);
      if (course) {
        setFormData(prev => ({
          ...prev,
          teacherId: course.teacherId,
        }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.studentId || !formData.courseId || !formData.teacherId) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (formData.grade < 0 || formData.grade > 20) {
      toast.error('La note doit être entre 0 et 20');
      return;
    }

    setIsSubmitting(true);
    try {
      const evaluationData = {
        studentId: formData.studentId,
        courseId: formData.courseId,
        teacherId: formData.teacherId,
        type: formData.type,
        date: new Date(formData.date),
        grade: formData.grade,
        comment: formData.comment || undefined,
        skills: formData.skills,
        isFinal: formData.isFinal,
        coefficient: formData.coefficient,
        examSessionId: formData.examSessionId || undefined,
      };

      if (evaluation) {
        EvaluationService.update(evaluation.id, evaluationData);
        toast.success('Évaluation mise à jour avec succès');
      } else {
        EvaluationService.create(evaluationData);
        toast.success('Évaluation créée avec succès');
      }

      onSuccess?.();
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de la sauvegarde de l\'évaluation');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddSkill = () => {
    setFormData(prev => ({
      ...prev,
      skills: [
        ...prev.skills,
        {
          id: Math.random().toString(36).substring(2, 15),
          skillName: '',
          grade: 0,
        },
      ],
    }));
  };

  const handleUpdateSkill = (skillId: string, updates: Partial<SkillEvaluation>) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.map(skill =>
        skill.id === skillId ? { ...skill, ...updates } : skill
      ),
    }));
  };

  const handleRemoveSkill = (skillId: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill.id !== skillId),
    }));
  };

  const studentOptions = students.map(s => ({
    value: s.id,
    label: `${s.firstName} ${s.lastName}`,
  }));

  const courseOptions = courses.map(c => ({
    value: c.id,
    label: `${c.title} - ${c.instrument?.name || ''}`,
  }));

  const teacherOptions = teachers.map(t => ({
    value: t.id,
    label: `${t.firstName} ${t.lastName}`,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={evaluation ? 'Modifier l\'évaluation' : 'Nouvelle évaluation'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Élève" required>
            <Select
              value={formData.studentId}
              onChange={(value) => {
                setFormData(prev => ({ ...prev, studentId: value }));
                // Charger les cours de l'élève
                const student = students.find(s => s.id === value);
                if (student && student.courses.length > 0) {
                  const firstCourse = student.courses[0];
                  setFormData(prev => ({
                    ...prev,
                    courseId: firstCourse.id,
                    teacherId: firstCourse.teacherId,
                  }));
                }
              }}
              options={[{ value: '', label: 'Sélectionner un élève' }, ...studentOptions]}
              disabled={!!studentId}
            />
          </FormField>

          <FormField label="Cours" required>
            <Select
              value={formData.courseId}
              onChange={(value) => {
                setFormData(prev => ({ ...prev, courseId: value }));
                // Charger le professeur du cours
                const course = courses.find(c => c.id === value);
                if (course) {
                  setFormData(prev => ({ ...prev, teacherId: course.teacherId }));
                }
              }}
              options={[{ value: '', label: 'Sélectionner un cours' }, ...courseOptions]}
              disabled={!!courseId}
            />
          </FormField>

          <FormField label="Professeur" required>
            <Select
              value={formData.teacherId}
              onChange={(value) => setFormData(prev => ({ ...prev, teacherId: value }))}
              options={[{ value: '', label: 'Sélectionner un professeur' }, ...teacherOptions]}
            />
          </FormField>

          <FormField label="Type d'évaluation" required>
            <Select
              value={formData.type}
              onChange={(value) => setFormData(prev => ({ ...prev, type: value as EvaluationType }))}
              options={evaluationTypeOptions}
            />
          </FormField>

          <FormField label="Date" required>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              className="input"
              required
            />
          </FormField>

          <FormField label="Note (sur 20)" required>
            <NumberInput
              value={formData.grade}
              onChange={(value) => setFormData(prev => ({ ...prev, grade: value }))}
              min={0}
              max={20}
              step={0.5}
              required
            />
          </FormField>

          <FormField label="Coefficient">
            <NumberInput
              value={formData.coefficient}
              onChange={(value) => setFormData(prev => ({ ...prev, coefficient: value }))}
              min={0.5}
              max={5}
              step={0.5}
            />
          </FormField>

          <FormField label="Évaluation finale">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.isFinal}
                onChange={(e) => setFormData(prev => ({ ...prev, isFinal: e.target.checked }))}
                className="checkbox"
              />
              <span className="text-sm text-gray-700">Marquer comme évaluation finale</span>
            </label>
          </FormField>
        </div>

        {/* Évaluation par compétences */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Compétences évaluées
              </label>
              <span className="text-sm text-gray-600">
                Évaluez les compétences spécifiques de l'élève
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddSkill}
              icon="fa-plus"
            >
              Ajouter une compétence
            </Button>
          </div>

          {formData.skills.length > 0 && (
            <div className="space-y-3">
              {formData.skills.map((skill, index) => (
                <div key={skill.id} className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField label="Nom de la compétence">
                      <input
                        type="text"
                        value={skill.skillName}
                        onChange={(e) => handleUpdateSkill(skill.id, { skillName: e.target.value })}
                        className="input"
                        placeholder="Ex: Technique, Interprétation..."
                      />
                    </FormField>
                    <FormField label="Note (sur 20)">
                      <NumberInput
                        value={skill.grade}
                        onChange={(value) => handleUpdateSkill(skill.id, { grade: value })}
                        min={0}
                        max={20}
                        step={0.5}
                      />
                    </FormField>
                    <div className="flex items-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveSkill(skill.id)}
                        icon="fa-trash"
                        className="text-error-600"
                      >
                        Supprimer
                      </Button>
                    </div>
                  </div>
                  <FormField label="Commentaire" className="mt-3">
                    <Textarea
                      value={skill.comment || ''}
                      onChange={(e) => handleUpdateSkill(skill.id, { comment: e.target.value })}
                      placeholder="Commentaire sur cette compétence..."
                      rows={2}
                    />
                  </FormField>
                </div>
              ))}
            </div>
          )}
        </div>

        <FormField label="Commentaire général">
          <Textarea
            value={formData.comment}
            onChange={(e) => setFormData(prev => ({ ...prev, comment: e.target.value }))}
            placeholder="Commentaire général sur l'évaluation..."
            rows={4}
          />
        </FormField>

        <FormActions
          onCancel={onClose}
          submitLabel={evaluation ? 'Modifier' : 'Créer'}
          loading={isSubmitting}
        >
          <button type="submit" className="hidden" />
        </FormActions>
      </form>
    </Modal>
  );
}

