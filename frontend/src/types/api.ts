// User Types
export interface User {
  id: string;
  phone: string;
  fullName: string;
  avatarUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Auth Types
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthResponseData {
  user: User;
  tokens: AuthTokens;
}

export interface RegisterRequest {
  phone: string;
  fullName: string;
  pin: string;
}

export interface LoginRequest {
  phone: string;
  pin: string;
}

export interface RefreshRequest {
  refreshToken: string;
}

export interface ChangePinRequest {
  currentPin: string;
  newPin: string;
}

export interface UpdateProfileRequest {
  fullName?: string;
  avatarUrl?: string;
}

// Wallet Types
export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  version: number;
  updatedAt?: string;
}

// Transaction Types
export type TransactionType = 'TOPUP' | 'TRANSFER';
export type TransactionStatus = 'PENDING' | 'COMPLETED' | 'FAILED';
export type LedgerDirection = 'DEBIT' | 'CREDIT';

export interface Transaction {
  id: string;
  reference: string;
  type: TransactionType;
  status: TransactionStatus;
  senderId?: string | null;
  senderName?: string;
  senderPhone?: string;
  receiverId?: string | null;
  receiverName?: string;
  receiverPhone?: string;
  amount: number;
  note?: string | null;
  createdAt: string;
  completedAt?: string | null;
  direction?: LedgerDirection;
  senderBalanceAfter?: number;
  receiverBalanceAfter?: number;
  paymentMethod?: string;
}

export interface TopupRequest {
  amount: number;
  paymentMethod?: string;
  idempotencyKey?: string;
}

export interface TopupResponseData {
  transactionId: string;
  reference: string;
  status: TransactionStatus;
  amount: number;
  balanceAfter: number;
  paymentMethod?: string;
}

export interface TransferRequest {
  receiverPhone: string;
  amount: number;
  note?: string;
  pin: string;
  idempotencyKey?: string;
}

export interface TransferResponseData {
  transactionId: string;
  reference: string;
  status: TransactionStatus;
  amount: number;
  senderBalanceAfter: number;
  receiverName?: string;
  receiverPhone?: string;
  note?: string;
}

// Generic API Response Wrappers (PRD §7.3)
export interface ApiError {
  code:
    | 'VALIDATION_ERROR'
    | 'UNAUTHORIZED'
    | 'INVALID_CREDENTIALS'
    | 'FORBIDDEN'
    | 'NOT_FOUND'
    | 'DUPLICATE_PHONE'
    | 'INSUFFICIENT_BALANCE'
    | 'SELF_TRANSFER'
    | 'RATE_LIMITED'
    | 'INTERNAL_ERROR'
    | string;
  message: string;
  details?: any;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: ApiError;
  timestamp: string;
}

export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface TransactionFilterParams {
  page?: number;
  size?: number;
  type?: 'ALL' | 'TOPUP' | 'TRANSFER_IN' | 'TRANSFER_OUT';
  search?: string;
  startDate?: string;
  endDate?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'TRANSFER_RECEIVED' | 'TRANSFER_SENT' | 'TOPUP_SUCCESS' | 'SECURITY';
  amount?: number;
  timestamp: string;
  read: boolean;
  reference?: string;
}
