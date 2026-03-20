import { StorageService } from '../../../shared/services/storageService';
import {
  SystemLog,
  SystemMetric,
  SystemSettings,
  Backup,
  SystemHealth,
  UserActivity,
} from '../types/admin';
import { User } from '../../../shared/types';
import { UserManagementService } from './userManagementService';

export class AdminService {
  private static readonly LOGS_KEY = 'system_logs';
  private static readonly SETTINGS_KEY = 'system_settings';
  private static readonly BACKUPS_KEY = 'system_backups';
  private static readonly METRICS_KEY = 'system_metrics';

  // ========== LOGS ==========

  /**
   * Récupère tous les logs
   */
  static getLogs(limit?: number): SystemLog[] {
    const logs = StorageService.get<SystemLog[]>(this.LOGS_KEY) || [];
    const sorted = logs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return limit ? sorted.slice(0, limit) : sorted;
  }

  /**
   * Récupère les logs filtrés
   */
  static getLogsFiltered(filters: {
    level?: SystemLog['level'];
    category?: SystemLog['category'];
    startDate?: Date;
    endDate?: Date;
  }): SystemLog[] {
    let logs = this.getLogs();
    
    if (filters.level) {
      logs = logs.filter((l) => l.level === filters.level);
    }
    
    if (filters.category) {
      logs = logs.filter((l) => l.category === filters.category);
    }
    
    if (filters.startDate) {
      logs = logs.filter((l) => l.createdAt >= filters.startDate!);
    }
    
    if (filters.endDate) {
      logs = logs.filter((l) => l.createdAt <= filters.endDate!);
    }
    
    return logs;
  }

  /**
   * Crée un nouveau log
   */
  static createLog(log: Omit<SystemLog, 'id' | 'createdAt' | 'updatedAt'>): SystemLog {
    const logs = this.getLogs();
    const newLog: SystemLog = {
      ...log,
      id: Math.random().toString(36).substring(2, 15),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    logs.push(newLog);
    // Garder seulement les 1000 derniers logs
    const limited = logs.slice(-1000);
    StorageService.set(this.LOGS_KEY, limited);
    return newLog;
  }

  /**
   * Supprime les logs anciens
   */
  static clearOldLogs(daysToKeep: number = 30): number {
    const logs = this.getLogs();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    
    const filtered = logs.filter((l) => l.createdAt >= cutoffDate);
    StorageService.set(this.LOGS_KEY, filtered);
    return logs.length - filtered.length;
  }

  // ========== SETTINGS ==========

  /**
   * Récupère tous les paramètres
   */
  static getSettings(): SystemSettings[] {
    return StorageService.get<SystemSettings[]>(this.SETTINGS_KEY) || [];
  }

  /**
   * Récupère un paramètre par clé
   */
  static getSetting(key: string): SystemSettings | null {
    const settings = this.getSettings();
    return settings.find((s) => s.key === key) || null;
  }

  /**
   * Met à jour ou crée un paramètre
   */
  static setSetting(
    key: string,
    value: string | number | boolean,
    type: SystemSettings['type'],
    category: SystemSettings['category'],
    description?: string,
    updatedBy?: string
  ): SystemSettings {
    const settings = this.getSettings();
    const existing = settings.find((s) => s.key === key);
    
    if (existing) {
      existing.value = value;
      existing.type = type;
      existing.category = category;
      existing.description = description || existing.description;
      existing.updatedAt = new Date();
      existing.updatedBy = updatedBy;
      StorageService.set(this.SETTINGS_KEY, settings);
      return existing;
    } else {
      const newSetting: SystemSettings = {
        id: Math.random().toString(36).substring(2, 15),
        key,
        value,
        type,
        category,
        description,
        updatedAt: new Date(),
        updatedBy,
      };
      settings.push(newSetting);
      StorageService.set(this.SETTINGS_KEY, settings);
      return newSetting;
    }
  }

  // ========== BACKUPS ==========

  /**
   * Récupère toutes les sauvegardes
   */
  static getBackups(): Backup[] {
    const backups = StorageService.get<Backup[]>(this.BACKUPS_KEY) || [];
    return backups.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  /**
   * Crée une nouvelle sauvegarde
   */
  static createBackup(
    name: string,
    type: Backup['type'],
    createdBy: string
  ): Backup {
    const backups = this.getBackups();
    const newBackup: Backup = {
      id: Math.random().toString(36).substring(2, 15),
      name,
      type,
      size: 0, // Sera mis à jour lors de la création réelle
      status: 'pending',
      createdAt: new Date(),
      createdBy,
      updatedAt: new Date(),
    };
    
    backups.push(newBackup);
    StorageService.set(this.BACKUPS_KEY, backups);
    return newBackup;
  }

  /**
   * Met à jour le statut d'une sauvegarde
   */
  static updateBackupStatus(
    id: string,
    status: Backup['status'],
    size?: number,
    error?: string
  ): Backup | null {
    const backups = this.getBackups();
    const backup = backups.find((b) => b.id === id);
    
    if (!backup) return null;
    
    backup.status = status;
    backup.updatedAt = new Date();
    if (size !== undefined) backup.size = size;
    if (error) backup.error = error;
    if (status === 'completed') backup.completedAt = new Date();
    
    StorageService.set(this.BACKUPS_KEY, backups);
    return backup;
  }

  /**
   * Supprime une sauvegarde
   */
  static deleteBackup(id: string): boolean {
    const backups = this.getBackups();
    const filtered = backups.filter((b) => b.id !== id);
    
    if (filtered.length === backups.length) return false;
    
    StorageService.set(this.BACKUPS_KEY, filtered);
    return true;
  }

  // ========== METRICS ==========

  /**
   * Récupère les métriques système
   */
  static getMetrics(): SystemMetric[] {
    return StorageService.get<SystemMetric[]>(this.METRICS_KEY) || [];
  }

  /**
   * Génère les métriques actuelles
   */
  static generateMetrics(): SystemMetric[] {
    const users = UserManagementService.getAll();
    const logs = this.getLogs();
    const backups = this.getBackups();
    
    // Calculer l'espace utilisé (simulation)
    const storageUsed = this.calculateStorageSize();
    
    const metrics: SystemMetric[] = [
      {
        name: 'Utilisateurs actifs',
        value: users.filter((u) => u.isActive).length,
        unit: 'utilisateurs',
        timestamp: new Date(),
        category: 'users',
      },
      {
        name: 'Total utilisateurs',
        value: users.length,
        unit: 'utilisateurs',
        timestamp: new Date(),
        category: 'users',
      },
      {
        name: 'Logs système',
        value: logs.length,
        unit: 'entrées',
        timestamp: new Date(),
        category: 'system',
      },
      {
        name: 'Sauvegardes',
        value: backups.length,
        unit: 'sauvegardes',
        timestamp: new Date(),
        category: 'system',
      },
      {
        name: 'Espace utilisé',
        value: storageUsed,
        unit: 'MB',
        timestamp: new Date(),
        category: 'storage',
      },
    ];
    
    StorageService.set(this.METRICS_KEY, metrics);
    return metrics;
  }

  /**
   * Calcule la taille du stockage utilisé (simulation)
   */
  private static calculateStorageSize(): number {
    // Simulation - en production, calculer la vraie taille
    const users = UserManagementService.getAll();
    const logs = this.getLogs();
    const backups = this.getBackups();
    
    // Estimation approximative
    const userSize = users.length * 0.5; // ~0.5 KB par utilisateur
    const logSize = logs.length * 0.1; // ~0.1 KB par log
    const backupSize = backups.reduce((sum, b) => sum + b.size / 1024 / 1024, 0);
    
    return Math.round((userSize + logSize + backupSize) * 100) / 100;
  }

  // ========== HEALTH ==========

  /**
   * Récupère l'état de santé du système
   */
  static getSystemHealth(): SystemHealth {
    const metrics = this.generateMetrics();
    const activeUsers = metrics.find((m) => m.name === 'Utilisateurs actifs')?.value || 0;
    
    return {
      status: activeUsers > 0 ? 'healthy' : 'degraded',
      uptime: Date.now() - (localStorage.getItem('maestro_start_time') 
        ? parseInt(localStorage.getItem('maestro_start_time')!) 
        : Date.now()),
      lastCheck: new Date(),
      services: {
        database: 'up',
        storage: 'up',
        api: 'up',
      },
    };
  }

  // ========== USER ACTIVITY ==========

  /**
   * Récupère l'activité des utilisateurs
   */
  static getUserActivity(): UserActivity[] {
    const users = UserManagementService.getAll();
    const logs = this.getLogs();
    
    return users.map((user) => {
      const userLogs = logs.filter((l) => l.userId === user.id);
      const loginLogs = userLogs.filter((l) => l.category === 'auth' && l.level === 'success');
      const lastLogin = loginLogs.length > 0 
        ? loginLogs[loginLogs.length - 1].createdAt 
        : undefined;
      
      return {
        userId: user.id,
        userEmail: user.email,
        userName: `${user.firstName} ${user.lastName}`,
        lastLogin,
        loginCount: loginLogs.length,
        actionsCount: userLogs.length,
        isActive: user.isActive,
      };
    });
  }
}

