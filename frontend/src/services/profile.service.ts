import api from '../lib/axios';
import type { User } from '../types/auth.types';

class ProfileService {
  async updateProfile(updates: { bio?: string; status?: string }): Promise<User> {
    const response = await api.patch<User>('/users/me', updates);
    return response.data;
  }

  async uploadAvatar(file: File): Promise<User> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post<User>('/users/me/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async getPublicProfile(userId: string): Promise<User> {
    const response = await api.get<User>(`/users/profile/${userId}`);
    return response.data;
  }
}

export const profileService = new ProfileService();
