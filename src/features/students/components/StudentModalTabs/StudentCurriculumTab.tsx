import { useState } from 'react';
import { Student, Curriculum, Instrument } from '../../../../shared/types';
import { Button, Badge, Modal, FormField, Select, Textarea } from '../../../../shared/components';
import { Level, LEVEL_LABELS } from '../../../../shared/constants/status';
import { StudentService } from '../../services/studentService';
import { InstrumentService } from '../../../instruments/services/instrumentService';

interface StudentCurriculumTabProps {
  student: Student;
  editable?: boolean;
}

export default function StudentCurriculumTab({ student, editable = false }: StudentCurriculumTabProps) {
  const [curriculum, setCurriculum] = useState<Curriculum | undefined>(student.curriculum);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: curriculum?.name || '',
    level: curriculum?.level || student.currentLevel,
    instrumentId: curriculum?.instrumentId || '',
    description: curriculum?.description || '',
    objectives: curriculum?.objectives?.join('\n') || '',
    duration: curriculum?.duration?.toString() || '12',
  });

  const instruments = InstrumentService.getAll();

  const handleSaveCurriculum = () => {
    if (!formData.name || !formData.instrumentId) return;

    const selectedInstrument = instruments.find((i) => i.id === formData.instrumentId);
    if (!selectedInstrument) return;

    const newCurriculum: Curriculum = {
      id: curriculum?.id || Math.random().toString(36).substring(2, 15),
      name: formData.name,
      level: formData.level as Level,
      instrumentId: formData.instrumentId,
      instrument: selectedInstrument,
      description: formData.description || undefined,
      objectives: formData.objectives
        .split('\n')
        .map((obj) => obj.trim())
        .filter((obj) => obj.length > 0),
      duration: parseInt(formData.duration) || 12,
      courses: curriculum?.courses || [],
      prerequisites: curriculum?.prerequisites,
    };

    setCurriculum(newCurriculum);
    StudentService.update(student.id, { curriculum: newCurriculum });
    setIsEditModalOpen(false);
  };

  const handleRemoveCurriculum = () => {
    setCurriculum(undefined);
    StudentService.update(student.id, { curriculum: undefined });
  };

  return (
    <div className="space-y-6">
      {curriculum ? (
        <div className="card p-6 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-xl font-bold mb-2">{curriculum.name}</h3>
              <div className="flex gap-2 mb-4">
                <Badge variant="primary">{LEVEL_LABELS[curriculum.level]}</Badge>
                <Badge variant="info">
                  <i className={`fas ${curriculum.instrument.icon} mr-1`} />
                  {curriculum.instrument.name}
                </Badge>
                <Badge variant="gray">{curriculum.duration} mois</Badge>
              </div>
            </div>
            {editable && (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" icon="fa-edit" onClick={() => setIsEditModalOpen(true)}>
                  Modifier
                </Button>
                <Button variant="danger" size="sm" icon="fa-trash" onClick={handleRemoveCurriculum}>
                  Retirer
                </Button>
              </div>
            )}
          </div>

          {curriculum.description && (
            <div>
              <h4 className="font-semibold mb-2">Description</h4>
              <p className="text-gray-700">{curriculum.description}</p>
            </div>
          )}

          {curriculum.objectives && curriculum.objectives.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2">Objectifs pédagogiques</h4>
              <ul className="list-disc list-inside space-y-1 text-gray-700">
                {curriculum.objectives.map((objective, index) => (
                  <li key={index}>{objective}</li>
                ))}
              </ul>
            </div>
          )}

          {curriculum.courses && curriculum.courses.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2">Cours associés</h4>
              <p className="text-gray-600">{curriculum.courses.length} cours associé(s)</p>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <i className="fas fa-graduation-cap text-4xl mb-3 opacity-50" />
          <p className="mb-4">Aucun cursus assigné</p>
          {editable && (
            <Button variant="primary" icon="fa-plus" onClick={() => setIsEditModalOpen(true)}>
              Assigner un cursus
            </Button>
          )}
        </div>
      )}

      {/* Modal d'édition/ajout de cursus */}
      {editable && (
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          title={curriculum ? 'Modifier le cursus' : 'Assigner un cursus'}
          size="lg"
        >
          <div className="space-y-4">
            <FormField label="Nom du cursus" required>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input-modern w-full"
                placeholder="Ex: Cursus violon débutant"
              />
            </FormField>

            <FormField label="Instrument" required>
              <Select
                value={formData.instrumentId}
                onChange={(value) => setFormData({ ...formData, instrumentId: value })}
                options={instruments.map((inst) => ({
                  value: inst.id,
                  label: `${inst.name} (${inst.category})`,
                }))}
              />
            </FormField>

            <FormField label="Niveau" required>
              <Select
                value={formData.level}
                onChange={(value) => setFormData({ ...formData, level: value as Level })}
                options={Object.entries(LEVEL_LABELS).map(([value, label]) => ({
                  value,
                  label,
                }))}
              />
            </FormField>

            <FormField label="Durée (en mois)" required>
              <input
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                className="input-modern w-full"
                min={1}
                max={60}
              />
            </FormField>

            <FormField label="Description">
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                placeholder="Description du cursus..."
              />
            </FormField>

            <FormField label="Objectifs pédagogiques (un par ligne)">
              <Textarea
                value={formData.objectives}
                onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                rows={5}
                placeholder="Objectif 1&#10;Objectif 2&#10;Objectif 3..."
              />
            </FormField>

            <div className="flex gap-3 justify-end mt-6">
              <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
                Annuler
              </Button>
              <Button variant="primary" onClick={handleSaveCurriculum}>
                {curriculum ? 'Modifier' : 'Assigner'}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

