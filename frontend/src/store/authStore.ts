import { create } from 'zustand';
import { User, AuthTokens, RegisterRequest, LoginRequest, UpdateProfileRequest, ChangePinRequest } from '../types/api';
import { authApi } from '../api/auth';
import { Storage } from '../utils/storage';

const TOKENS_KEY = 'paywave_auth_tokens';
const USER_KEY = 'paywave_auth_user';

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitializing: boolean;
  error: string | null;

  initAuth: () => Promise<void>;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: UpdateProfileRequest) => Promise<void>;
  changePin: (data: ChangePinRequest) => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  tokens: null,
  isAuthenticated: false,
  isLoading: false,
  isInitializing: true,
  error: null,

  initAuth: async () => {
    try {
      set({ isInitializing: true });
      const savedTokens = await Storage.getObject<AuthTokens>(TOKENS_KEY);
      const savedUser = await Storage.getObject<User>(USER_KEY);

      if (savedTokens?.accessToken && savedUser?.id) {
        set({
          tokens: savedTokens,
          user: savedUser,
          isAuthenticated: true,
        });

        // Background profile refresh
        try {
          const freshUser = await authApi.getCurrentUser(savedUser.id);
          set({ user: freshUser });
          await Storage.setObject(USER_KEY, freshUser);
        } catch {
          // If offline or network issue, keep cached user
        }
      } else {
        set({ tokens: null, user: null, isAuthenticated: false });
      }
    } catch (e) {
      console.warn('initAuth error:', e);
      set({ tokens: null, user: null, isAuthenticated: false });
    } finally {
      set({ isInitializing: false });
    }
  },

  login: async (data: LoginRequest) => {
    try {
      set({ isLoading: true, error: null });
      const res = await authApi.login(data);
      await Storage.setObject(TOKENS_KEY, res.tokens);
      await Storage.setObject(USER_KEY, res.user);

      set({
        user: res.user,
        tokens: res.tokens,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err: any) {
      const message =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        'Gagal masuk. Periksa nomor HP dan PIN Anda.';
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },

  register: async (data: RegisterRequest) => {
    try {
      set({ isLoading: true, error: null });
      const res = await authApi.register(data);
      await Storage.setObject(TOKENS_KEY, res.tokens);
      await Storage.setObject(USER_KEY, res.user);

      set({
        user: res.user,
        tokens: res.tokens,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err: any) {
      const message =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        'Pendaftaran gagal. Silakan coba lagi.';
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },

  logout: async () => {
    try {
      set({ isLoading: true });
      await authApi.logout();
    } catch {
      // Ignore
    } finally {
      await Storage.removeItem(TOKENS_KEY);
      await Storage.removeItem(USER_KEY);
      set({
        user: null,
        tokens: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    }
  },

  updateProfile: async (data: UpdateProfileRequest) => {
    const { user } = get();
    if (!user) return;
    try {
      set({ isLoading: true, error: null });
      const updated = await authApi.updateProfile(user.id, data);
      await Storage.setObject(USER_KEY, updated);
      set({ user: updated, isLoading: false });
    } catch (err: any) {
      const message =
        err.response?.data?.error?.message ||
        err.message ||
        'Gagal memperbarui profil.';
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },

  changePin: async (data: ChangePinRequest) => {
    const { user } = get();
    if (!user) return;
    try {
      set({ isLoading: true, error: null });
      await authApi.changePin(user.id, data);
      set({ isLoading: false });
    } catch (err: any) {
      const message =
        err.response?.data?.error?.message ||
        err.message ||
        'Gagal mengganti PIN.';
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },

  clearError: () => set({ error: null }),
}));
