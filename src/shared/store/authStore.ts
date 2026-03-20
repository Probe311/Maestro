import { create } from 'zustand';
import { User, UserRole } from '../types';
import { StorageService } from '../services/storageService';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => void;
  hasRole: (role: UserRole | UserRole[]) => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,

  login: async (email: string, password: string) => {
    // Récupérer les utilisateurs depuis localStorage
    const users = StorageService.get<User[]>('users') || [];
    
    // Chercher l'utilisateur
    const user = users.find(
      (u) => u.email === email && u.password === password && u.isActive
    );

    if (user) {
      // Créer une copie sans le mot de passe pour la sécurité
      const { password: _, ...userWithoutPassword } = user;
      const userSafe = { ...userWithoutPassword, password: '' } as User;
      
      set({ user: userSafe, isAuthenticated: true });
      StorageService.set('currentUser', userSafe);
      return true;
    }

    return false;
  },

  logout: () => {
    set({ user: null, isAuthenticated: false });
    StorageService.remove('currentUser');
  },

  checkAuth: () => {
    const currentUser = StorageService.get<User>('currentUser');
    if (currentUser) {
      // Vérifier que l'utilisateur existe toujours
      const users = StorageService.get<User[]>('users') || [];
      const user = users.find((u) => u.id === currentUser.id && u.isActive);
      
      if (user) {
        const { password: _, ...userWithoutPassword } = user;
        const userSafe = { ...userWithoutPassword, password: '' } as User;
        set({ user: userSafe, isAuthenticated: true });
      } else {
        StorageService.remove('currentUser');
        set({ user: null, isAuthenticated: false });
      }
    }
  },

  hasRole: (role: UserRole | UserRole[]) => {
    const { user } = get();
    if (!user) return false;
    
    if (Array.isArray(role)) {
      return role.includes(user.role);
    }
    return user.role === role;
  },
}));

