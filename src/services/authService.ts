import api from './api';
import type { User } from '../types/auth';

const STORAGE_KEY = 'quasar_auth_user';
const TOKEN_KEY = 'quasar_auth_token';

export const authService = {
  async login(email: string, password: string): Promise<User> {
    // 1. Post to /auth/token to get the authentication token
    const tokenResponse = await api.post<{ data: { token: string } }>('/auth/token', {
      email,
      password,
      deviceName: 'web',
    });

    const token = tokenResponse.data?.data?.token;
    if (!token) {
      throw new Error('Não foi possível obter o token de autenticação.');
    }

    // Save token to localStorage
    localStorage.setItem(TOKEN_KEY, token);

    // 2. Fetch authenticated user details from /auth/user using the new token
    const userResponse = await api.get<{ data: { id: number; name: string; email: string } }>('/auth/user', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const userData = userResponse.data?.data;
    if (!userData) {
      throw new Error('Não foi possível obter os dados do usuário autenticado.');
    }

    // Derive initials for the avatar and use a default role
    const initials = userData.name
      ? userData.name
          .split(' ')
          .map((n) => n[0])
          .slice(0, 2)
          .join('')
          .toUpperCase()
      : 'U';

    const user: User = {
      email: userData.email,
      name: userData.name,
      role: 'Store Manager', // Default fallback role
      avatar: initials,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    return user;
  },

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(TOKEN_KEY);
  },

  getCurrentUser(): User | null {
    if (typeof window === 'undefined') return null;
    const userStr = localStorage.getItem(STORAGE_KEY);
    if (!userStr) return null;
    try {
      return JSON.parse(userStr) as User;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
  },

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  },
};

