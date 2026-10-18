import { apiClient } from './client';
import { mockService } from './mockService';
import {
  Wallet,
  TopupRequest,
  TopupResponseData,
  TransferRequest,
  TransferResponseData,
  ApiResponse,
} from '../types/api';
import { isMockMode } from './auth';

export const walletApi = {
  async getWallet(userId: string): Promise<Wallet> {
    if (await isMockMode()) {
      return await mockService.getWallet(userId);
    }
    const res = await apiClient.get<ApiResponse<Wallet>>('/wallets/me');
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Failed to fetch wallet');
    }
    return res.data.data;
  },

  async topup(userId: string, data: TopupRequest): Promise<TopupResponseData> {
    if (await isMockMode()) {
      return await mockService.topup(userId, data);
    }
    const res = await apiClient.post<ApiResponse<TopupResponseData>>('/wallets/topup', data);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Topup failed');
    }
    return res.data.data;
  },

  async transfer(userId: string, data: TransferRequest): Promise<TransferResponseData> {
    if (await isMockMode()) {
      return await mockService.transfer(userId, data);
    }
    const res = await apiClient.post<ApiResponse<TransferResponseData>>('/wallets/transfer', data);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Transfer failed');
    }
    return res.data.data;
  },
};
