import api from './api';
import type { SystemUser } from '../types/user';

const ENDPOINT = '/users';

export const userService = {
  async getUsers(): Promise<SystemUser[]> {
    const response = await api.get<SystemUser[]>(ENDPOINT);
    let data = response.data;

    // Safety fallback just like other services
    if (data && !Array.isArray(data)) {
      const obj = data as Record<string, unknown>;
      if (Array.isArray(obj.data)) {
        data = obj.data as SystemUser[];
      } else if (Array.isArray(obj.users)) {
        data = obj.users as SystemUser[];
      } else {
        console.error('getUsers: response.data is not an array', data);
        data = [];
      }
    } else if (!data) {
      data = [];
    }

    return data as SystemUser[];
  },

  async getUserById(id: string): Promise<SystemUser> {
    const response = await api.get<SystemUser>(`${ENDPOINT}/${id}`);
    return response.data;
  },

  async createUser(user: Omit<SystemUser, 'id'>): Promise<SystemUser> {
    const response = await api.post<SystemUser>(ENDPOINT, user);
    return response.data;
  },

  async updateUser(id: string, user: Partial<SystemUser>): Promise<SystemUser> {
    const response = await api.put<SystemUser>(`${ENDPOINT}/${id}`, user);
    return response.data;
  },

  async deleteUser(id: string): Promise<void> {
    await api.delete(`${ENDPOINT}/${id}`);
  }
};
