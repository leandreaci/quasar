import type { User } from '../types/auth';

const STORAGE_KEY = 'quasar_auth_user';

// Mock credentials matching the layout header
const MOCK_USER: User = {
  email: 'leandro@voidstore.com',
  name: 'Leandro Andreaci',
  role: 'Store Manager',
  avatar: 'LA'
};

export const authService = {
  // Simulates a network login request
  async login(email: string, password: string): Promise<User> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (email.toLowerCase() === 'leandro@voidstore.com' && password === 'quasar123') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_USER));
          resolve(MOCK_USER);
        } else {
          reject(new Error('E-mail ou senha inválidos. Use leandro@voidstore.com e quasar123.'));
        }
      }, 800); // Simulate API latency
    });
  },

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
  },

  getCurrentUser(): User | null {
    if (typeof window === 'undefined') return null;
    const userStr = localStorage.getItem(STORAGE_KEY);
    if (!userStr) return null;
    try {
      return JSON.parse(userStr) as User;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  },

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }
};
