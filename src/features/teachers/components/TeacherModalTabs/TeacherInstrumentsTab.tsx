import { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Teacher, Instrument } from '../../../../shared/types';
import { InstrumentService } from '../../../instruments/services/instrumentService';
import { TeacherService } from '../../services/teacherService';
import { getInstrumentIconClass } from '../../../../shared/utils/instrumentIconUtils';

interface TeacherInstrumentsTabProps {
  teacher: Teacher;
  editable?: boolean;
}

export interface TeacherInstrumentsTabRef {
  save: () => void;
}

const TeacherInstrumentsTab = forwardRef<TeacherInstrumentsTabRef, TeacherInstrumentsTabProps>(
  ({ teacher, editable = false }, ref) => {
    const [instruments, setInstruments] = useState<Instrument[]>([]);
    const [selectedInstruments, setSelectedInstruments] = useState<string[]>(teacher.instruments || []);

    useEffect(() => {
      const allInstruments = InstrumentService.getAll();
      setInstruments(allInstruments);
    }, []);

    useEffect(() => {
      setSelectedInstruments(teacher.instruments || []);
    }, [teacher]);

    const toggleInstrument = (instrumentId: string) => {
      setSelectedInstruments((prev) =>
        prev.includes(instrumentId)
          ? prev.filter((id) => id !== instrumentId)
          : [...prev, instrumentId]
      );
    };

    const handleSave = () => {
      const teacherData = {
        instruments: selectedInstruments,
      };

      TeacherService.update(teacher.id, teacherData);
    };

    useImperativeHandle(ref, () => ({
      save: handleSave,
    }));

  if (editable) {
    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Instruments enseignés <span className="text-error-500">*</span>
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {instruments.map((instrument) => (
              <label
                key={instrument.id}
                className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-colors ${
                  selectedInstruments.includes(instrument.id)
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-300 hover:bg-gray-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedInstruments.includes(instrument.id)}
                  onChange={() => toggleInstrument(instrument.id)}
                  className="rounded"
                />
                <i className={`${getInstrumentIconClass(instrument.icon)} ${instrument.icon} text-primary-500`} />
                <span className="text-sm font-medium">{instrument.name}</span>
              </label>
            ))}
          </div>
          {instruments.length === 0 && (
            <p className="text-sm text-gray-500">Aucun instrument disponible. Créez d'abord des instruments.</p>
          )}
        </div>
      </div>
    );
  }

  // Mode visualisation
  const teacherInstruments = instruments.filter((inst) => selectedInstruments.includes(inst.id));

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Instruments enseignés</h3>
        {teacherInstruments.length === 0 ? (
          <p className="text-gray-500">Aucun instrument assigné</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {teacherInstruments.map((instrument) => (
              <div
                key={instrument.id}
                className="flex items-center gap-2 p-3 border border-primary-200 bg-primary-50 rounded-lg"
              >
                <i className={`${getInstrumentIconClass(instrument.icon)} ${instrument.icon} text-primary-500`} />
                <span className="text-sm font-medium">{instrument.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
  }
);

TeacherInstrumentsTab.displayName = 'TeacherInstrumentsTab';

export default TeacherInstrumentsTab;

