import { Course, Level } from '../../../shared/types';
import { CourseService } from '../../planning/services/courseService';
import { StorageService } from '../../../shared/services/storageService';

export interface PricingRule {
  id: string;
  courseType?: string;
  level?: Level;
  instrumentId?: string;
  basePrice: number;
  discountPercentage?: number;
  scholarshipEligible: boolean;
  startDate: Date;
  endDate?: Date;
  isActive: boolean;
}

export interface Pricing {
  id: string;
  courseId: string;
  course: Course;
  basePrice: number;
  finalPrice: number;
  discounts: Discount[];
  scholarshipAmount?: number;
  notes?: string;
}

export interface Discount {
  type: 'percentage' | 'fixed';
  amount: number;
  reason: string;
}

export class PricingService {
  private static readonly STORAGE_KEY = 'pricingRules';

  /**
   * Récupère toutes les règles de tarification
   */
  static getAllRules(): PricingRule[] {
    const rules = StorageService.get<PricingRule[]>(this.STORAGE_KEY) || [];
    return rules.map(r => ({
      ...r,
      startDate: r.startDate instanceof Date ? r.startDate : new Date(r.startDate),
      endDate: r.endDate ? (r.endDate instanceof Date ? r.endDate : new Date(r.endDate)) : undefined,
    }));
  }

  /**
   * Récupère une règle par ID
   */
  static getRuleById(id: string): PricingRule | null {
    const rules = this.getAllRules();
    return rules.find(r => r.id === id) || null;
  }

  /**
   * Crée une nouvelle règle de tarification
   */
  static createRule(rule: Omit<PricingRule, 'id'>): PricingRule {
    const rules = this.getAllRules();
    const newRule: PricingRule = {
      ...rule,
      id: Math.random().toString(36).substring(2, 15),
    };
    rules.push(newRule);
    StorageService.set(this.STORAGE_KEY, rules);
    return newRule;
  }

  /**
   * Met à jour une règle de tarification
   */
  static updateRule(id: string, updates: Partial<PricingRule>): PricingRule | null {
    const rules = this.getAllRules();
    const index = rules.findIndex(r => r.id === id);
    if (index === -1) return null;

    rules[index] = { ...rules[index], ...updates };
    StorageService.set(this.STORAGE_KEY, rules);
    return rules[index];
  }

  /**
   * Supprime une règle de tarification
   */
  static deleteRule(id: string): boolean {
    const rules = this.getAllRules();
    const filtered = rules.filter(r => r.id !== id);
    if (filtered.length === rules.length) return false;
    StorageService.set(this.STORAGE_KEY, filtered);
    return true;
  }

  /**
   * Calcule le prix d'un cours selon les règles
   */
  static calculatePrice(
    courseId: string,
    options: {
      discounts?: Discount[];
      scholarshipAmount?: number;
    } = {}
  ): Pricing {
    const course = CourseService.getById(courseId);
    if (!course) {
      throw new Error('Cours introuvable');
    }

    // Trouver la règle applicable
    const applicableRule = this.findApplicableRule(course);
    if (!applicableRule) {
      throw new Error('Aucune règle de tarification applicable');
    }

    let basePrice = applicableRule.basePrice;
    let finalPrice = basePrice;
    const discounts: Discount[] = [];

    // Appliquer les remises de la règle
    if (applicableRule.discountPercentage) {
      const discountAmount = (basePrice * applicableRule.discountPercentage) / 100;
      finalPrice -= discountAmount;
      discounts.push({
        type: 'percentage',
        amount: discountAmount,
        reason: 'Remise automatique',
      });
    }

    // Appliquer les remises personnalisées
    if (options.discounts) {
      options.discounts.forEach(discount => {
        if (discount.type === 'percentage') {
          const discountAmount = (finalPrice * discount.amount) / 100;
          finalPrice -= discountAmount;
        } else {
          finalPrice -= discount.amount;
        }
        discounts.push(discount);
      });
    }

    // Appliquer la bourse
    if (options.scholarshipAmount) {
      finalPrice -= options.scholarshipAmount;
    }

    // S'assurer que le prix final n'est pas négatif
    finalPrice = Math.max(0, finalPrice);

    return {
      id: Math.random().toString(36).substring(2, 15),
      courseId: course.id,
      course,
      basePrice,
      finalPrice,
      discounts,
      scholarshipAmount: options.scholarshipAmount,
    };
  }

  /**
   * Trouve la règle applicable pour un cours
   */
  private static findApplicableRule(course: Course): PricingRule | null {
    const rules = this.getAllRules();
    const now = new Date();

    // Filtrer les règles actives et valides
    const activeRules = rules.filter(rule => {
      if (!rule.isActive) return false;
      if (rule.startDate > now) return false;
      if (rule.endDate && rule.endDate < now) return false;
      return true;
    });

    // Trier par spécificité (plus spécifique en premier)
    const sortedRules = activeRules.sort((a, b) => {
      const aSpecificity = this.getRuleSpecificity(a);
      const bSpecificity = this.getRuleSpecificity(b);
      return bSpecificity - aSpecificity;
    });

    // Trouver la première règle qui correspond
    for (const rule of sortedRules) {
      if (this.ruleMatchesCourse(rule, course)) {
        return rule;
      }
    }

    return null;
  }

  /**
   * Calcule la spécificité d'une règle (plus spécifique = nombre plus élevé)
   */
  private static getRuleSpecificity(rule: PricingRule): number {
    let specificity = 0;
    if (rule.courseType) specificity += 3;
    if (rule.level) specificity += 2;
    if (rule.instrumentId) specificity += 1;
    return specificity;
  }

  /**
   * Vérifie si une règle correspond à un cours
   */
  private static ruleMatchesCourse(rule: PricingRule, course: Course): boolean {
    if (rule.courseType && course.type !== rule.courseType) return false;
    if (rule.level && course.level !== rule.level) return false;
    if (rule.instrumentId && course.instrumentId !== rule.instrumentId) return false;
    return true;
  }

  /**
   * Récupère l'historique des tarifs d'un cours
   */
  static getPriceHistory(courseId: string): PricingRule[] {
    const rules = this.getAllRules();
    const course = CourseService.getById(courseId);
    if (!course) return [];

    return rules.filter(rule => {
      if (rule.courseType && course.type !== rule.courseType) return false;
      if (rule.level && course.level !== rule.level) return false;
      if (rule.instrumentId && course.instrumentId !== rule.instrumentId) return false;
      return true;
    }).sort((a, b) => b.startDate.getTime() - a.startDate.getTime());
  }
}

