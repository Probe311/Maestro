import { BaseEntity } from './common';
import { UserRole } from '../constants/roles';
import { Address } from './common';

export interface User extends BaseEntity {
  email: string;
  password: string; // Hashé en production
  firstName: string;
  lastName: string;
  phone?: string;
  address?: Address;
  role: UserRole;
  avatar?: string;
  isActive: boolean;
}

