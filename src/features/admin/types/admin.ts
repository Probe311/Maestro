import { BaseEntity } from '../../../shared/types/common';
import { UserRole } from '../../../shared/constants/roles';

export interface SystemLog extends BaseEntity {
  level: 'info' | 'warning' | 'error' | 'success';
  message: string;
  category: 'auth' | 'user' | 'system' | 'security' | 'database' | 'api';
  userId?: string;
  userEmail?: string;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
}

export interface SystemMetric {
  name: string;
  value: number;
  unit: string;
  timestamp: Date;
  category: 'performance' | 'storage' | 'users' | 'system';
}

export interface SystemSettings {
  id: string;
  key: string;
  value: string | number | boolean;
  type: 'string' | 'number' | 'boolean' | 'json';
  category: 'general' | 'security' | 'email' | 'backup' | 'integration';
  description?: string;
  updatedAt: Date;
  updatedBy?: string;
}

export interface Backup extends BaseEntity {
  name: string;
  type: 'full' | 'incremental' | 'manual';
  size: number; // en bytes
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  createdAt: Date;
  completedAt?: Date;
  error?: string;
  createdBy: string;
}

export interface Permission {
  id: string;
  name: string;
  description: string;
  resource: string;
  action: 'read' | 'write' | 'delete' | 'manage';
}

export interface RolePermission {
  role: UserRole;
  permissions: Permission[];
}

export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'down';
  uptime: number; // en secondes
  lastCheck: Date;
  services: {
    database: 'up' | 'down';
    storage: 'up' | 'down';
    api: 'up' | 'down';
  };
}

export interface UserActivity {
  userId: string;
  userEmail: string;
  userName: string;
  lastLogin?: Date;
  loginCount: number;
  actionsCount: number;
  isActive: boolean;
}

