import { create } from 'zustand';
import {
  Wallet,
  Transaction,
  TopupRequest,
  TopupResponseData,
  TransferRequest,
  TransferResponseData,
  NotificationItem,
  TransactionFilterParams,
} from '../types/api';
import { walletApi } from '../api/wallet';
import { transactionApi } from '../api/transaction';
import { authApi } from '../api/auth';
import { mockService } from '../api/mockService';
import { Storage } from '../utils/storage';
import { USE_MOCK_MODE_KEY, API_BASE_URL_KEY, applyApiBaseUrl, getDefaultBaseUrl } from '../api/client';
import { useAuthStore } from './authStore';

interface WalletState {
  wallet: Wallet | null;
  transactions: Transaction[];
  page: number;
  totalPages: number;
  totalElements: number;
  filterType: 'ALL' | 'TOPUP' | 'TRANSFER_IN' | 'TRANSFER_OUT';
  searchQuery: string;

  isWalletLoading: boolean;
  isTransactionsLoading: boolean;
  isRefreshing: boolean;
  isTopupLoading: boolean;
  isTransferLoading: boolean;
  error: string | null;

  recentContacts: Array<{ fullName: string; phone: string; avatarUrl?: string }>;
  notifications: NotificationItem[];
  notificationState: 'loading' | 'ready' | 'error' | 'saving' | 'saveError';
  unreadCount: number;

  isMockMode: boolean;
  baseUrl: string;

  // Actions
  initSettings: () => Promise<void>;
  loadWallet: () => Promise<void>;
  loadTransactions: (refresh?: boolean) => Promise<void>;
  loadMoreTransactions: () => Promise<void>;
  setFilterType: (filter: 'ALL' | 'TOPUP' | 'TRANSFER_IN' | 'TRANSFER_OUT') => void;
  setSearchQuery: (q: string) => void;
  topup: (data: TopupRequest) => Promise<TopupResponseData>;
  transfer: (data: TransferRequest) => Promise<TransferResponseData>;
  lookupContact: (phone: string) => Promise<{ fullName: string; phone: string; avatarUrl?: string } | null>;
  loadRecentContacts: () => Promise<void>;
  loadNotifications: () => Promise<void>;
  markAllNotificationsAsRead: () => Promise<void>;
  toggleMockMode: (enable: boolean) => Promise<void>;
  setBaseUrl: (url: string) => Promise<void>;
  resetMockData: () => Promise<void>;
  clearError: () => void;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  wallet: null,
  transactions: [],
  page: 0,
  totalPages: 1,
  totalElements: 0,
  filterType: 'ALL',
  searchQuery: '',

  isWalletLoading: false,
  isTransactionsLoading: false,
  isRefreshing: false,
  isTopupLoading: false,
  isTransferLoading: false,
  error: null,

  recentContacts: [],
  notifications: [],
  notificationState: 'loading',
  unreadCount: 0,

  isMockMode: true,
  baseUrl: 'http://localhost:8080/v1',

  initSettings: async () => {
    try {
      const mockModeVal = await Storage.getItem(USE_MOCK_MODE_KEY);
      const isMock = mockModeVal === null ? true : mockModeVal === 'true';
      const savedBaseUrl = await Storage.getItem(API_BASE_URL_KEY);

      const baseUrl = savedBaseUrl || getDefaultBaseUrl();
      // Make the axios instance actually use the saved Developer-Mode base URL
      applyApiBaseUrl(baseUrl);

      set({
        isMockMode: isMock,
        baseUrl,
      });
      console.log(`[PayWave] API mode: ${isMock ? 'MOCK' : 'LIVE'} (${baseUrl})`);
    } catch (e) {
      console.warn('initSettings error:', e);
    }
  },

  loadWallet: async () => {
    const user = useAuthStore.getState().user;
    if (!user) return;
    try {
      set({ isWalletLoading: true, error: null });
      const wallet = await walletApi.getWallet(user.id);
      set({ wallet, isWalletLoading: false });
    } catch (err: any) {
      const message =
        err.response?.data?.error?.message ||
        err.message ||
        'Gagal memuat saldo dompet.';
      set({ isWalletLoading: false, error: message });
    }
  },

  loadTransactions: async (refresh = false) => {
    const user = useAuthStore.getState().user;
    if (!user) return;
    try {
      if (refresh) {
        set({ isRefreshing: true });
      } else {
        set({ isTransactionsLoading: true });
      }

      const { filterType, searchQuery } = get();
      const params: TransactionFilterParams = {
        page: 0,
        size: 20,
        type: filterType,
        search: searchQuery,
      };

      const res = await transactionApi.getTransactions(user.id, params);
      set({
        transactions: res.items,
        page: res.page,
        totalPages: res.totalPages,
        totalElements: res.totalElements,
        isTransactionsLoading: false,
        isRefreshing: false,
      });
    } catch (err: any) {
      set({
        isTransactionsLoading: false,
        isRefreshing: false,
        error: err.message || 'Gagal memuat riwayat transaksi.',
      });
    }
  },

  loadMoreTransactions: async () => {
    const user = useAuthStore.getState().user;
    const { page, totalPages, isTransactionsLoading, filterType, searchQuery, transactions } = get();
    if (!user || isTransactionsLoading || page + 1 >= totalPages) return;

    try {
      set({ isTransactionsLoading: true });
      const nextPage = page + 1;
      const res = await transactionApi.getTransactions(user.id, {
        page: nextPage,
        size: 20,
        type: filterType,
        search: searchQuery,
      });

      set({
        transactions: [...transactions, ...res.items],
        page: res.page,
        totalPages: res.totalPages,
        isTransactionsLoading: false,
      });
    } catch {
      set({ isTransactionsLoading: false });
    }
  },

  setFilterType: (filter) => {
    set({ filterType: filter });
    get().loadTransactions();
  },

  setSearchQuery: (q) => {
    set({ searchQuery: q });
    get().loadTransactions();
  },

  topup: async (data: TopupRequest) => {
    const user = useAuthStore.getState().user;
    if (!user) throw new Error('Pengguna tidak ditemukan');
    try {
      set({ isTopupLoading: true, error: null });
      const res = await walletApi.topup(user.id, data);
      
      // Update local wallet balance immediately
      set((state) => ({
        wallet: state.wallet
          ? {
              ...state.wallet,
              balance: res.balanceAfter,
              version: state.wallet.version + 1,
            }
          : null,
        isTopupLoading: false,
      }));

      // Refresh list & notifications
      get().loadTransactions(true);
      get().loadNotifications();
      return res;
    } catch (err: any) {
      const message =
        err.response?.data?.error?.message ||
        err.message ||
        'Top up gagal. Silakan coba lagi.';
      set({ isTopupLoading: false, error: message });
      throw new Error(message);
    }
  },

  transfer: async (data: TransferRequest) => {
    const user = useAuthStore.getState().user;
    if (!user) throw new Error('Pengguna tidak ditemukan');
    try {
      set({ isTransferLoading: true, error: null });
      const res = await walletApi.transfer(user.id, data);

      // Update local wallet balance immediately
      set((state) => ({
        wallet: state.wallet
          ? {
              ...state.wallet,
              balance: res.senderBalanceAfter,
              version: state.wallet.version + 1,
            }
          : null,
        isTransferLoading: false,
      }));

      // Refresh list & notifications & recent contacts
      get().loadTransactions(true);
      get().loadNotifications();
      get().loadRecentContacts();
      return res;
    } catch (err: any) {
      const message =
        err.response?.data?.error?.message ||
        err.message ||
        'Transfer gagal. Silakan periksa saldo dan nomor tujuan.';
      set({ isTransferLoading: false, error: message });
      throw new Error(message);
    }
  },

  lookupContact: async (phone: string) => {
    try {
      return await authApi.lookupContact(phone);
    } catch {
      return null;
    }
  },

  loadRecentContacts: async () => {
    const user = useAuthStore.getState().user;
    if (!user) return;
    try {
      const contacts = await authApi.getRecentContacts(user.id);
      set({ recentContacts: contacts });
    } catch {
      // Ignore
    }
  },

  loadNotifications: async () => {
    const user = useAuthStore.getState().user;
    if (!user || get().notificationState === 'saving') return;
    set({ notificationState: 'loading' });
    try {
      const notifs = await transactionApi.getNotifications(user.id);
      const unread = notifs.filter((n) => !n.read).length;
      if (useAuthStore.getState().user?.id === user.id) {
        set({ notifications: notifs, unreadCount: unread, notificationState: 'ready' });
      }
    } catch {
      set({ notificationState: 'error', notifications: [], unreadCount: 0 });
    }
  },

  markAllNotificationsAsRead: async () => {
    const user = useAuthStore.getState().user;
    if (!user) return;
    set({ notificationState: 'saving' });
    try {
      await transactionApi.markNotificationsAsRead(user.id);
      if (useAuthStore.getState().user?.id !== user.id) return;
      set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
        unreadCount: 0,
        notificationState: 'ready',
      }));
    } catch {
      set({ notificationState: 'saveError' });
    }
  },

  toggleMockMode: async (enable: boolean) => {
    await Storage.setItem(USE_MOCK_MODE_KEY, enable ? 'true' : 'false');
    set({ isMockMode: enable });
    get().loadWallet();
    get().loadTransactions(true);
    get().loadRecentContacts();
    get().loadNotifications();
  },

  setBaseUrl: async (url: string) => {
    const normalized = url.trim().replace(/\/+$/, '');
    await Storage.setItem(API_BASE_URL_KEY, normalized);
    // Re-point the shared axios instance to the new backend immediately
    applyApiBaseUrl(normalized);
    set({ baseUrl: normalized });
  },

  resetMockData: async () => {
    await mockService.resetData();
    get().loadWallet();
    get().loadTransactions(true);
    get().loadRecentContacts();
    get().loadNotifications();
  },

  clearError: () => set({ error: null }),
}));
