import api, { getAllPages } from './api';
import type { SystemUser } from '../types/user';

const ENDPOINT = '/user';

export const userService = {
  async getUsers(): Promise<SystemUser[]> {
    return getAllPages<SystemUser>(ENDPOINT);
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
