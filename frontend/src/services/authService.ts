import api from '../lib/axios';
import { ChangePasswordRequest, UpdateProfileRequest, AuthResponse } from '../types';

export const authService = {
  forgotPassword: async (email: string): Promise<void> => {
    const response = await api.post('/auth/forgot-password', { email });
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Password reset request failed');
    }
  },

  changePassword: async (request: ChangePasswordRequest): Promise<void> => {
    const response = await api.put('/auth/change-password', request);
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Change password failed');
    }
  },

  getProfile: async (): Promise<AuthResponse['user']> => {
    const response = await api.get('/auth/profile');
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to fetch profile');
  },

  updateProfile: async (request: UpdateProfileRequest): Promise<AuthResponse['user']> => {
    const response = await api.put('/auth/profile', request);
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Profile update failed');
  },
};
