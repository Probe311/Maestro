/**
 * Utilitaires de validation pour les formulaires
 */

export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  email?: boolean;
  custom?: (value: any) => string | null;
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

/**
 * Valide une valeur selon une règle
 */
export function validateField(value: any, rule: ValidationRule, fieldName: string): string | null {
  if (rule.required && (value === null || value === undefined || value === '')) {
    return `${fieldName} est requis`;
  }

  if (value === null || value === undefined || value === '') {
    return null; // Pas de validation si le champ n'est pas requis et est vide
  }

  if (rule.minLength && String(value).length < rule.minLength) {
    return `${fieldName} doit contenir au moins ${rule.minLength} caractères`;
  }

  if (rule.maxLength && String(value).length > rule.maxLength) {
    return `${fieldName} doit contenir au maximum ${rule.maxLength} caractères`;
  }

  if (rule.pattern && !rule.pattern.test(String(value))) {
    return `${fieldName} n'est pas au bon format`;
  }

  if (rule.email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(String(value))) {
      return `${fieldName} doit être une adresse email valide`;
    }
  }

  if (rule.custom) {
    return rule.custom(value);
  }

  return null;
}

/**
 * Valide un objet de formulaire selon des règles
 */
export function validateForm<T extends Record<string, any>>(
  data: T,
  rules: Record<keyof T, ValidationRule>
): ValidationResult {
  const errors: Record<string, string> = {};

  for (const [field, rule] of Object.entries(rules)) {
    const error = validateField(data[field], rule, field);
    if (error) {
      errors[field] = error;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Règles de validation communes
 */
export const commonRules = {
  required: (fieldName: string): ValidationRule => ({
    required: true,
  }),
  email: (fieldName: string): ValidationRule => ({
    email: true,
  }),
  minLength: (length: number, fieldName: string): ValidationRule => ({
    minLength: length,
  }),
  maxLength: (length: number, fieldName: string): ValidationRule => ({
    maxLength: length,
  }),
  phone: (fieldName: string): ValidationRule => ({
    pattern: /^[0-9+\-\s()]+$/,
  }),
  url: (fieldName: string): ValidationRule => ({
    pattern: /^https?:\/\/.+/,
  }),
};

