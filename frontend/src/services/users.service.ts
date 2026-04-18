import api from '../lib/axios';
import type { User } from '../types/auth.types';

class UsersService {
  async searchUsers(query: string = ''): Promise<User[]> {
    const response = await api.get<User[]>('/users', { params: { q: query } });
    return response.data;
  }
}

export const usersService = new UsersService();
