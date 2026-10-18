import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { Platform } from 'react-native';
import { Storage } from '../utils/storage';
import { ApiResponse, AuthTokens } from '../types/api';

/** Default API base URL per platform (Android emulator reaches host machine via 10.0.2.2). */
export const getDefaultBaseUrl = (): string => {
  if (Platform.OS === 'android') {
    return process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:8080/v1';
  }
  return process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080/v1';
};

const DEFAULT_BASE_URL = getDefaultBaseUrl();

export const API_BASE_URL_KEY = 'paywave_api_base_url';
export const USE_MOCK_MODE_KEY = 'paywave_use_mock_mode';

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: AxiosError | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

export const createApiClient = (baseURL: string = DEFAULT_BASE_URL): AxiosInstance => {
  const instance = axios.create({
    baseURL,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request Interceptor: Attach JWT Access Token
  instance.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
      const tokens = await Storage.getObject<AuthTokens>('paywave_auth_tokens');
      if (tokens?.accessToken && config.headers) {
        config.headers.Authorization = `Bearer ${tokens.accessToken}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response Interceptor: Handle 401 & Token Refresh Rotation
  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError<ApiResponse>) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

      // Handle 401 Unauthorized
      if (error.response?.status === 401 && !originalRequest._retry) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((token) => {
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${token}`;
              }
              return instance(originalRequest);
            })
            .catch((err) => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const tokens = await Storage.getObject<AuthTokens>('paywave_auth_tokens');
          if (!tokens?.refreshToken) {
            throw new Error('No refresh token available');
          }

          // Use the ACTIVE base URL (may have been changed via Developer Mode)
          const refreshRes = await axios.post<ApiResponse<{ tokens: AuthTokens }>>(
            `${getApiBaseUrl()}/auth/refresh`,
            { refreshToken: tokens.refreshToken }
          );

          if (refreshRes.data.success && refreshRes.data.data?.tokens) {
            const newTokens = refreshRes.data.data.tokens;
            await Storage.setObject('paywave_auth_tokens', newTokens);

            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newTokens.accessToken}`;
            }
            processQueue(null, newTokens.accessToken);
            return instance(originalRequest);
          } else {
            throw new Error('Token refresh rejected');
          }
        } catch (refreshErr) {
          processQueue(refreshErr as AxiosError, null);
          await Storage.removeItem('paywave_auth_tokens');
          await Storage.removeItem('paywave_auth_user');
          return Promise.reject(refreshErr);
        } finally {
          isRefreshing = false;
        }
      }

      return Promise.reject(error);
    }
  );

  return instance;
};

/** Currently active base URL (follows Developer Mode changes). */
let activeBaseURL = DEFAULT_BASE_URL;

export const getApiBaseUrl = (): string => activeBaseURL;

/**
 * Applies a base URL saved via Developer Mode at runtime.
 * Invalid/empty values are ignored, keeping the current URL.
 */
export const applyApiBaseUrl = (url?: string | null): void => {
  if (url && /^https?:\/\/.+/.test(url.trim())) {
    activeBaseURL = url.trim().replace(/\/+$/, '');
  }
  apiClient.defaults.baseURL = activeBaseURL;
};

export const apiClient = createApiClient();
