import { apiClient } from './client';
import { mockService } from './mockService';
import {
  RegisterRequest,
  LoginRequest,
  AuthResponseData,
  User,
  ChangePinRequest,
  UpdateProfileRequest,
  ApiResponse,
} from '../types/api';
import { Storage } from '../utils/storage';
import { USE_MOCK_MODE_KEY } from './client';

export const isMockMode = async (): Promise<boolean> => {
  const val = await Storage.getItem(USE_MOCK_MODE_KEY);
  // Default to mock mode (true) unless explicitly set to false
  return val === null || val === 'true';
};

export const authApi = {
  async register(data: RegisterRequest): Promise<AuthResponseData> {
    if (await isMockMode()) {
      return await mockService.register(data.phone, data.fullName, data.pin);
    }
    const res = await apiClient.post<ApiResponse<AuthResponseData>>('/auth/register', data);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Registration failed');
    }
    return res.data.data;
  },

  async login(data: LoginRequest): Promise<AuthResponseData> {
    if (await isMockMode()) {
      return await mockService.login(data.phone, data.pin);
    }
    const res = await apiClient.post<ApiResponse<AuthResponseData>>('/auth/login', data);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Login failed');
    }
    return res.data.data;
  },

  async logout(): Promise<void> {
    if (await isMockMode()) {
      return;
    }
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Ignore network failure on logout
    }
  },

  async getCurrentUser(userId?: string): Promise<User> {
    if (await isMockMode()) {
      if (!userId) throw new Error('User ID required');
      return await mockService.getCurrentUser(userId);
    }
    const res = await apiClient.get<ApiResponse<User>>('/users/me');
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Failed to fetch user');
    }
    return res.data.data;
  },

  async updateProfile(userId: string, data: UpdateProfileRequest): Promise<User> {
    if (await isMockMode()) {
      return await mockService.updateProfile(userId, data);
    }
    const res = await apiClient.patch<ApiResponse<User>>('/users/me', data);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Failed to update profile');
    }
    return res.data.data;
  },

  async changePin(userId: string, data: ChangePinRequest): Promise<void> {
    if (await isMockMode()) {
      return await mockService.changePin(userId, data.currentPin, data.newPin);
    }
    const res = await apiClient.post<ApiResponse<void>>('/auth/change-pin', data);
    if (!res.data.success) {
      throw new Error(res.data.error?.message || 'Failed to change PIN');
    }
  },

  async lookupContact(phone: string): Promise<{ fullName: string; phone: string; avatarUrl?: string } | null> {
    if (await isMockMode()) {
      return await mockService.lookupContact(phone);
    }
    try {
      const res = await apiClient.get<ApiResponse<{ fullName: string; phone: string; avatarUrl?: string }>>(`/users/lookup?phone=${encodeURIComponent(phone)}`);
      return res.data.data || null;
    } catch {
      return null;
    }
  },

  async getRecentContacts(userId: string): Promise<Array<{ fullName: string; phone: string; avatarUrl?: string }>> {
    if (await isMockMode()) {
      return await mockService.getRecentContacts(userId);
    }
    try {
      const res = await apiClient.get<ApiResponse<Array<{ fullName: string; phone: string; avatarUrl?: string }>>>('/users/contacts');
      return res.data.data || [];
    } catch {
      return [];
    }
  },
};
