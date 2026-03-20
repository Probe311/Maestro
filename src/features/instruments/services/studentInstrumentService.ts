import { StudentInstrument } from '../../../shared/types';
import { StorageService } from '../../../shared/services/storageService';
import { InstrumentService } from './instrumentService';

export class StudentInstrumentService {
  private static readonly STORAGE_KEY = 'studentInstruments';

  /**
   * Récupère tous les prêts d'instruments
   */
  static getAll(): StudentInstrument[] {
    return StorageService.get<StudentInstrument[]>(this.STORAGE_KEY) || [];
  }

  /**
   * Récupère un prêt par ID
   */
  static getById(id: string): StudentInstrument | null {
    const loans = this.getAll();
    return loans.find((l) => l.id === id) || null;
  }

  /**
   * Récupère les prêts d'un élève
   */
  static getByStudentId(studentId: string): StudentInstrument[] {
    const loans = this.getAll();
    return loans.filter((l) => l.studentId === studentId && !l.returnDate);
  }

  /**
   * Récupère tous les prêts d'un élève (y compris les retours)
   */
  static getAllByStudentId(studentId: string): StudentInstrument[] {
    const loans = this.getAll();
    return loans.filter((l) => l.studentId === studentId);
  }

  /**
   * Récupère les prêts d'un instrument
   */
  static getByInstrumentId(instrumentId: string): StudentInstrument[] {
    const loans = this.getAll();
    return loans.filter((l) => l.instrumentId === instrumentId && !l.returnDate);
  }

  /**
   * Récupère tous les prêts actifs (non retournés)
   */
  static getActiveLoans(): StudentInstrument[] {
    const loans = this.getAll();
    return loans.filter((l) => !l.returnDate);
  }

  /**
   * Crée un nouveau prêt d'instrument
   */
  static create(loan: Omit<StudentInstrument, 'id' | 'instrument'>): StudentInstrument {
    const loans = this.getAll();
    const instrument = InstrumentService.getById(loan.instrumentId);
    
    if (!instrument) {
      throw new Error('Instrument introuvable');
    }

    if (instrument.availableCount <= 0) {
      throw new Error('Aucun instrument disponible');
    }

    const newLoan: StudentInstrument = {
      ...loan,
      id: Math.random().toString(36).substring(2, 15),
      instrument,
    };

    loans.push(newLoan);

    // Mettre à jour la disponibilité de l'instrument
    InstrumentService.update(loan.instrumentId, {
      availableCount: instrument.availableCount - 1,
    });

    StorageService.set(this.STORAGE_KEY, loans);
    return newLoan;
  }

  /**
   * Enregistre le retour d'un instrument
   */
  static returnLoan(loanId: string, returnDate: Date, returnCondition?: string, notes?: string): StudentInstrument | null {
    const loans = this.getAll();
    const index = loans.findIndex((l) => l.id === loanId);

    if (index === -1) return null;

    const loan = loans[index];
    const instrument = InstrumentService.getById(loan.instrumentId);

    if (!instrument) return null;

    // Mettre à jour le prêt
    loans[index] = {
      ...loan,
      returnDate,
      condition: returnCondition || loan.condition,
      notes: notes || loan.notes,
    };

    // Mettre à jour la disponibilité de l'instrument
    InstrumentService.update(loan.instrumentId, {
      availableCount: instrument.availableCount + 1,
    });

    StorageService.set(this.STORAGE_KEY, loans);
    return loans[index];
  }

  /**
   * Supprime un prêt (pour les erreurs de saisie)
   */
  static delete(id: string): boolean {
    const loans = this.getAll();
    const loan = loans.find((l) => l.id === id);
    
    if (!loan) return false;

    // Si le prêt est actif, remettre l'instrument en stock
    if (!loan.returnDate) {
      const instrument = InstrumentService.getById(loan.instrumentId);
      if (instrument) {
        InstrumentService.update(loan.instrumentId, {
          availableCount: instrument.availableCount + 1,
        });
      }
    }

    const filtered = loans.filter((l) => l.id !== id);
    StorageService.set(this.STORAGE_KEY, filtered);
    return true;
  }

  /**
   * Récupère les prêts avec date de retour proche (dans les 7 jours)
   */
  static getLoansReturningSoon(days: number = 7): StudentInstrument[] {
    const loans = this.getActiveLoans();
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + days);

    return loans.filter((loan) => {
      // Si une date de retour prévue est définie dans les notes ou ailleurs
      // Pour l'instant, on retourne tous les prêts actifs
      // Cette logique peut être améliorée si on ajoute un champ returnDueDate
      return !loan.returnDate;
    });
  }

  /**
   * Récupère les prêts en retard (retour prévu dépassé)
   */
  static getOverdueLoans(): StudentInstrument[] {
    // Cette fonction nécessiterait un champ returnDueDate dans StudentInstrument
    // Pour l'instant, on retourne un tableau vide
    return [];
  }
}

