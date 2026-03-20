import { User } from '../../../shared/types';
import { UserRole } from '../../../shared/constants/roles';
import { StorageService } from '../../../shared/services/storageService';

export class UserManagementService {
  private static readonly STORAGE_KEY = 'users';

  /**
   * Récupère tous les utilisateurs
   */
  static getAll(): User[] {
    return StorageService.get<User[]>(this.STORAGE_KEY) || [];
  }

  /**
   * Récupère un utilisateur par ID
   */
  static getById(id: string): User | null {
    const users = this.getAll();
    return users.find((u) => u.id === id) || null;
  }

  /**
   * Récupère un utilisateur par email
   */
  static getByEmail(email: string): User | null {
    const users = this.getAll();
    return users.find((u) => u.email === email) || null;
  }

  /**
   * Crée un nouvel utilisateur
   */
  static create(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): User {
    const users = this.getAll();
    
    // Vérifier si l'email existe déjà
    if (users.some((u) => u.email === userData.email)) {
      throw new Error('Un utilisateur avec cet email existe déjà');
    }

    const newUser: User = {
      ...userData,
      id: Math.random().toString(36).substring(2, 15),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    users.push(newUser);
    StorageService.set(this.STORAGE_KEY, users);
    return newUser;
  }

  /**
   * Met à jour un utilisateur
   */
  static update(id: string, updates: Partial<User>): User | null {
    const users = this.getAll();
    const index = users.findIndex((u) => u.id === id);
    
    if (index === -1) return null;

    // Vérifier si l'email est modifié et s'il existe déjà
    if (updates.email && updates.email !== users[index].email) {
      if (users.some((u) => u.email === updates.email && u.id !== id)) {
        throw new Error('Un utilisateur avec cet email existe déjà');
      }
    }

    users[index] = {
      ...users[index],
      ...updates,
      id, // Garder l'ID original
      updatedAt: new Date(),
    };
    
    StorageService.set(this.STORAGE_KEY, users);
    return users[index];
  }

  /**
   * Supprime un utilisateur
   */
  static delete(id: string): boolean {
    const users = this.getAll();
    const filtered = users.filter((u) => u.id !== id);
    
    if (filtered.length === users.length) return false;
    
    StorageService.set(this.STORAGE_KEY, filtered);
    return true;
  }

  /**
   * Active ou désactive un utilisateur
   */
  static toggleActive(id: string): User | null {
    const user = this.getById(id);
    if (!user) return null;
    
    return this.update(id, { isActive: !user.isActive });
  }

  /**
   * Change le rôle d'un utilisateur
   */
  static changeRole(id: string, role: UserRole): User | null {
    return this.update(id, { role });
  }

  /**
   * Recherche des utilisateurs
   */
  static search(query: string): User[] {
    const users = this.getAll();
    const lowerQuery = query.toLowerCase();
    
    return users.filter((u) =>
      u.firstName.toLowerCase().includes(lowerQuery) ||
      u.lastName.toLowerCase().includes(lowerQuery) ||
      u.email.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Filtre les utilisateurs par rôle
   */
  static filterByRole(role: UserRole): User[] {
    const users = this.getAll();
    return users.filter((u) => u.role === role);
  }

  /**
   * Filtre les utilisateurs actifs/inactifs
   */
  static filterByActive(isActive: boolean): User[] {
    const users = this.getAll();
    return users.filter((u) => u.isActive === isActive);
  }

  /**
   * Récupère les statistiques des utilisateurs
   */
  static getStatistics() {
    const users = this.getAll();
    const byRole = users.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {} as Record<UserRole, number>);

    return {
      total: users.length,
      active: users.filter((u) => u.isActive).length,
      inactive: users.filter((u) => !u.isActive).length,
      byRole,
    };
  }
}

