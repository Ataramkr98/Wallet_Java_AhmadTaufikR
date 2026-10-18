import { apiClient } from './client';
import { mockService } from './mockService';
import {
  Transaction,
  PageResponse,
  TransactionFilterParams,
  ApiResponse,
  NotificationItem,
} from '../types/api';
import { isMockMode } from './auth';

export const transactionApi = {
  async getTransactions(
    userId: string,
    params: TransactionFilterParams = {}
  ): Promise<PageResponse<Transaction>> {
    if (await isMockMode()) {
      return await mockService.getTransactions(userId, params);
    }
    const queryParams = new URLSearchParams();
    if (params.page !== undefined) queryParams.append('page', params.page.toString());
    if (params.size !== undefined) queryParams.append('size', params.size.toString());
    if (params.type && params.type !== 'ALL') queryParams.append('type', params.type);
    if (params.search) queryParams.append('search', params.search);

    const res = await apiClient.get<ApiResponse<PageResponse<Transaction>>>(
      `/transactions?${queryParams.toString()}`
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Failed to fetch transactions');
    }
    return res.data.data;
  },

  async getTransactionById(id: string): Promise<Transaction> {
    if (await isMockMode()) {
      return await mockService.getTransactionById(id);
    }
    const res = await apiClient.get<ApiResponse<Transaction>>(`/transactions/${id}`);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Failed to fetch transaction details');
    }
    return res.data.data;
  },

  async getNotifications(userId: string): Promise<NotificationItem[]> {
    if (await isMockMode()) {
      return await mockService.getNotifications(userId);
    }
    try {
      const res = await apiClient.get<ApiResponse<NotificationItem[]>>('/notifications');
      return res.data.data || [];
    } catch {
      return [];
    }
  },

  async markNotificationsAsRead(userId: string): Promise<void> {
    if (await isMockMode()) {
      return await mockService.markNotificationsAsRead(userId);
    }
    try {
      await apiClient.post('/notifications/read-all');
    } catch {
      // Ignore notification read failure
    }
  },
};
