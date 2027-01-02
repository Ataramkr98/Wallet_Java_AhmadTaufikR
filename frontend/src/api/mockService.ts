import {
  User,
  Wallet,
  Transaction,
  AuthTokens,
  PageResponse,
  TransactionFilterParams,
  TopupRequest,
  TopupResponseData,
  TransferRequest,
  TransferResponseData,
  NotificationItem,
} from '../types/api';
import { Storage } from '../utils/storage';
import { generateReference } from '../utils/format';

interface MockDatabase {
  users: Array<User & { pin: string }>;
  wallets: Record<string, Wallet>; // keyed by userId
  transactions: Transaction[];
  notifications: Record<string, NotificationItem[]>; // keyed by userId
}

const STORAGE_KEY = 'paywave_mock_database_v1';

const INITIAL_DATABASE: MockDatabase = {
  users: [
    {
      id: 'user-rina-uuid-1',
      phone: '+6281234567890',
      fullName: 'Rina Wulandari',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      pin: '123456',
      createdAt: '2026-01-15T08:00:00Z',
    },
    {
      id: 'user-budi-uuid-2',
      phone: '+6281987654321',
      fullName: 'Budi Santoso',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      pin: '123456',
      createdAt: '2026-02-10T09:30:00Z',
    },
    {
      id: 'user-siti-uuid-3',
      phone: '+6285551234567',
      fullName: 'Siti Rahma',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      pin: '123456',
      createdAt: '2026-03-01T11:15:00Z',
    },
    {
      id: 'user-andi-uuid-4',
      phone: '+6289876543210',
      fullName: 'Andi Saputra',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      pin: '123456',
      createdAt: '2026-03-12T14:00:00Z',
    },
  ],
  wallets: {
    'user-rina-uuid-1': {
      id: 'wallet-rina-1',
      userId: 'user-rina-uuid-1',
      balance: 1250000,
      currency: 'IDR',
      version: 4,
      updatedAt: '2026-08-27T08:00:00Z',
    },
    'user-budi-uuid-2': {
      id: 'wallet-budi-2',
      userId: 'user-budi-uuid-2',
      balance: 3400000,
      currency: 'IDR',
      version: 8,
      updatedAt: '2026-08-27T07:30:00Z',
    },
    'user-siti-uuid-3': {
      id: 'wallet-siti-3',
      userId: 'user-siti-uuid-3',
      balance: 750000,
      currency: 'IDR',
      version: 3,
      updatedAt: '2026-08-26T16:00:00Z',
    },
    'user-andi-uuid-4': {
      id: 'wallet-andi-4',
      userId: 'user-andi-uuid-4',
      balance: 500000,
      currency: 'IDR',
      version: 2,
      updatedAt: '2026-08-25T10:00:00Z',
    },
  },
  transactions: [
    {
      id: 'tx-001',
      reference: 'TOP-20260827-BCA99',
      type: 'TOPUP',
      status: 'COMPLETED',
      senderId: null,
      receiverId: 'user-rina-uuid-1',
      receiverName: 'Rina Wulandari',
      receiverPhone: '+6281234567890',
      amount: 500000,
      note: 'Top up via BCA Virtual Account',
      createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
      completedAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
      paymentMethod: 'BCA Virtual Account',
      receiverBalanceAfter: 1250000,
    },
    {
      id: 'tx-002',
      reference: 'TRF-20260826-X8A2C1',
      type: 'TRANSFER',
      status: 'COMPLETED',
      senderId: 'user-rina-uuid-1',
      senderName: 'Rina Wulandari',
      senderPhone: '+6281234567890',
      receiverId: 'user-andi-uuid-4',
      receiverName: 'Andi Saputra',
      receiverPhone: '+6289876543210',
      amount: 50000,
      note: 'Lunch yesterday',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
      completedAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
      senderBalanceAfter: 750000,
      receiverBalanceAfter: 500000,
    },
    {
      id: 'tx-003',
      reference: 'TRF-20260825-K3L9M2',
      type: 'TRANSFER',
      status: 'COMPLETED',
      senderId: 'user-siti-uuid-3',
      senderName: 'Siti Rahma',
      senderPhone: '+6285551234567',
      receiverId: 'user-rina-uuid-1',
      receiverName: 'Rina Wulandari',
      receiverPhone: '+6281234567890',
      amount: 100000,
      note: 'Movie ticket reimbursement',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      completedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      senderBalanceAfter: 650000,
      receiverBalanceAfter: 800000,
    },
    {
      id: 'tx-004',
      reference: 'TRF-20260824-P9Q4R7',
      type: 'TRANSFER',
      status: 'COMPLETED',
      senderId: 'user-budi-uuid-2',
      senderName: 'Budi Santoso',
      senderPhone: '+6281987654321',
      receiverId: 'user-rina-uuid-1',
      receiverName: 'Rina Wulandari',
      receiverPhone: '+6281234567890',
      amount: 250000,
      note: 'Coffee & Snacks meeting',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
      completedAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
      senderBalanceAfter: 3400000,
      receiverBalanceAfter: 700000,
    },
  ],
  notifications: {
    'user-rina-uuid-1': [
      {
        id: 'notif-1',
        title: 'Top Up Successful',
        message: 'Top Up of Rp 500.000 via BCA VA completed successfully.',
        type: 'TOPUP_SUCCESS',
        amount: 500000,
        timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
        read: false,
        reference: 'TOP-20260827-BCA99',
      },
      {
        id: 'notif-2',
        title: 'Money Received',
        message: 'Siti Rahma sent you Rp 100.000 (Movie ticket reimbursement).',
        type: 'TRANSFER_RECEIVED',
        amount: 100000,
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
        read: true,
        reference: 'TRF-20260825-K3L9M2',
      },
    ],
  },
};

class MockService {
  private db: MockDatabase | null = null;

  private async getDb(): Promise<MockDatabase> {
    if (this.db) return this.db;
    const stored = await Storage.getObject<MockDatabase>(STORAGE_KEY);
    if (stored && stored.users && stored.wallets) {
      this.db = stored;
    } else {
      this.db = JSON.parse(JSON.stringify(INITIAL_DATABASE));
      await this.saveDb();
    }
    return this.db!;
  }

  private async saveDb(): Promise<void> {
    if (this.db) {
      await Storage.setObject(STORAGE_KEY, this.db);
    }
  }

  public async resetData(): Promise<void> {
    this.db = JSON.parse(JSON.stringify(INITIAL_DATABASE));
    await this.saveDb();
  }

  // Simulate network delay for authentic realistic feel
  private async delay(ms = 250): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // Auth

  public async login(phone: string, pin: string): Promise<{ user: User; tokens: AuthTokens }> {
    await this.delay(350);
    const db = await this.getDb();
    const cleanPhone = phone.replace(/[\s-]/g, '');
    const userWithPin = db.users.find(
      (u) => u.phone.replace(/[\s-]/g, '') === cleanPhone
    );

    if (!userWithPin || userWithPin.pin !== pin) {
      const error: any = new Error('Invalid phone number or PIN');
      error.response = {
        status: 401,
        data: {
          success: false,
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'Nomor HP atau PIN salah',
          },
        },
      };
      throw error;
    }

    const { pin: _, ...user } = userWithPin;
    const tokens: AuthTokens = {
      accessToken: `mock_access_token_${user.id}_${Date.now()}`,
      refreshToken: `mock_refresh_token_${user.id}_${Date.now()}`,
      expiresIn: 900,
    };

    return { user, tokens };
  }

  public async register(
    phone: string,
    fullName: string,
    pin: string
  ): Promise<{ user: User; tokens: AuthTokens }> {
    await this.delay(400);
    const db = await this.getDb();
    const cleanPhone = phone.replace(/[\s-]/g, '');

    const existing = db.users.find(
      (u) => u.phone.replace(/[\s-]/g, '') === cleanPhone
    );
    if (existing) {
      const error: any = new Error('Phone number already registered');
      error.response = {
        status: 409,
        data: {
          success: false,
          error: {
            code: 'DUPLICATE_PHONE',
            message: 'Nomor telepon sudah terdaftar',
          },
        },
      };
      throw error;
    }

    const newUserId = `user-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newUser = {
      id: newUserId,
      phone: cleanPhone.startsWith('+62') ? cleanPhone : `+62${cleanPhone.replace(/^0/, '')}`,
      fullName,
      pin,
      avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
      createdAt: new Date().toISOString(),
    };

    // Create wallet with 0 balance
    const newWallet: Wallet = {
      id: `wallet-${Date.now()}`,
      userId: newUserId,
      balance: 0,
      currency: 'IDR',
      version: 1,
      updatedAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    db.wallets[newUserId] = newWallet;
    db.notifications[newUserId] = [
      {
        id: `notif-welcome-${Date.now()}`,
        title: 'Welcome to PayWave!',
        message: 'Your digital wallet is active. Top up your balance to start sending money instantly.',
        type: 'SECURITY',
        timestamp: new Date().toISOString(),
        read: false,
      },
    ];

    await this.saveDb();

    const { pin: _, ...user } = newUser;
    const tokens: AuthTokens = {
      accessToken: `mock_access_token_${user.id}_${Date.now()}`,
      refreshToken: `mock_refresh_token_${user.id}_${Date.now()}`,
      expiresIn: 900,
    };

    return { user, tokens };
  }

  public async getCurrentUser(userId: string): Promise<User> {
    await this.delay(100);
    const db = await this.getDb();
    const found = db.users.find((u) => u.id === userId);
    if (!found) {
      throw new Error('User not found');
    }
    const { pin: _, ...user } = found;
    return user;
  }

  public async updateProfile(userId: string, data: { fullName?: string; avatarUrl?: string }): Promise<User> {
    await this.delay(200);
    const db = await this.getDb();
    const userIndex = db.users.findIndex((u) => u.id === userId);
    if (userIndex === -1) throw new Error('User not found');

    if (data.fullName) db.users[userIndex].fullName = data.fullName;
    if (data.avatarUrl) db.users[userIndex].avatarUrl = data.avatarUrl;
    db.users[userIndex].updatedAt = new Date().toISOString();

    await this.saveDb();
    const { pin: _, ...user } = db.users[userIndex];
    return user;
  }

  public async changePin(userId: string, currentPin: string, newPin: string): Promise<void> {
    await this.delay(250);
    const db = await this.getDb();
    const userIndex = db.users.findIndex((u) => u.id === userId);
    if (userIndex === -1) throw new Error('User not found');

    if (db.users[userIndex].pin !== currentPin) {
      const error: any = new Error('Current PIN is incorrect');
      error.response = {
        status: 400,
        data: {
          success: false,
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'PIN saat ini salah',
          },
        },
      };
      throw error;
    }

    db.users[userIndex].pin = newPin;
    await this.saveDb();
  }

  public async lookupContact(phone: string): Promise<{ fullName: string; phone: string; avatarUrl?: string } | null> {
    await this.delay(150);
    const db = await this.getDb();
    const clean = phone.replace(/[\s-]/g, '');
    const found = db.users.find((u) => u.phone.replace(/[\s-]/g, '') === clean);
    if (found) {
      return { fullName: found.fullName, phone: found.phone, avatarUrl: found.avatarUrl };
    }
    return null;
  }

  public async getRecentContacts(userId: string): Promise<Array<{ fullName: string; phone: string; avatarUrl?: string }>> {
    const db = await this.getDb();
    const contactsMap = new Map<string, { fullName: string; phone: string; avatarUrl?: string }>();

    // First collect all other users from the database as suggestions
    for (const u of db.users) {
      if (u.id !== userId) {
        contactsMap.set(u.phone, { fullName: u.fullName, phone: u.phone, avatarUrl: u.avatarUrl });
      }
    }
    return Array.from(contactsMap.values());
  }

  // Wallet & balance

  public async getWallet(userId: string): Promise<Wallet> {
    await this.delay(100);
    const db = await this.getDb();
    let wallet = db.wallets[userId];
    if (!wallet) {
      wallet = {
        id: `wallet-${userId}`,
        userId,
        balance: 0,
        currency: 'IDR',
        version: 1,
        updatedAt: new Date().toISOString(),
      };
      db.wallets[userId] = wallet;
      await this.saveDb();
    }
    return wallet;
  }

  public async topup(userId: string, req: TopupRequest): Promise<TopupResponseData> {
    await this.delay(400);
    const db = await this.getDb();
    const wallet = db.wallets[userId];
    if (!wallet) throw new Error('Wallet not found');

    const amount = Number(req.amount);
    if (amount <= 0 || isNaN(amount)) {
      throw new Error('Top up amount must be greater than 0');
    }

    wallet.balance += amount;
    wallet.version += 1;
    wallet.updatedAt = new Date().toISOString();

    const user = db.users.find((u) => u.id === userId);
    const reference = generateReference('TOP');
    const txId = `tx-${Date.now()}`;

    const tx: Transaction = {
      id: txId,
      reference,
      type: 'TOPUP',
      status: 'COMPLETED',
      senderId: null,
      receiverId: userId,
      receiverName: user?.fullName || 'Self',
      receiverPhone: user?.phone || '',
      amount,
      note: req.paymentMethod ? `Top up via ${req.paymentMethod}` : 'Top Up Saldo PayWave',
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      receiverBalanceAfter: wallet.balance,
      paymentMethod: req.paymentMethod || 'Instant Top-Up',
    };

    db.transactions.unshift(tx);

    // Dispatch notification
    if (!db.notifications[userId]) db.notifications[userId] = [];
    db.notifications[userId].unshift({
      id: `notif-${Date.now()}`,
      title: 'Top Up Berhasil',
      message: `Top up sebesar Rp ${new Intl.NumberFormat('id-ID').format(amount)} berhasil masuk ke saldo kamu.`,
      type: 'TOPUP_SUCCESS',
      amount,
      timestamp: new Date().toISOString(),
      read: false,
      reference,
    });

    await this.saveDb();

    return {
      transactionId: txId,
      reference,
      status: 'COMPLETED',
      amount,
      balanceAfter: wallet.balance,
      paymentMethod: req.paymentMethod,
    };
  }

  public async transfer(userId: string, req: TransferRequest): Promise<TransferResponseData> {
    await this.delay(500);
    const db = await this.getDb();

    const sender = db.users.find((u) => u.id === userId);
    if (!sender) throw new Error('Sender user not found');

    // 1. PIN verification
    if (sender.pin !== req.pin) {
      const error: any = new Error('Invalid PIN');
      error.response = {
        status: 401,
        data: {
          success: false,
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'PIN transaksi yang kamu masukkan salah',
          },
        },
      };
      throw error;
    }

    const senderWallet = db.wallets[userId];
    if (!senderWallet) throw new Error('Sender wallet not found');

    const amount = Number(req.amount);
    if (amount <= 0 || isNaN(amount)) {
      throw new Error('Transfer amount must be greater than 0');
    }

    // 2. Insufficient Balance check (PRD §3.4)
    if (senderWallet.balance < amount) {
      const error: any = new Error('Insufficient balance');
      error.response = {
        status: 422,
        data: {
          success: false,
          error: {
            code: 'INSUFFICIENT_BALANCE',
            message: 'Saldo PayWave kamu tidak mencukupi untuk transfer ini',
          },
        },
      };
      throw error;
    }

    // 3. Self Transfer check (PRD §3.4)
    const cleanReceiverPhone = req.receiverPhone.replace(/[\s-]/g, '');
    const cleanSenderPhone = sender.phone.replace(/[\s-]/g, '');
    if (cleanReceiverPhone === cleanSenderPhone) {
      const error: any = new Error('Self transfer not allowed');
      error.response = {
        status: 422,
        data: {
          success: false,
          error: {
            code: 'SELF_TRANSFER',
            message: 'Tidak dapat melakukan transfer ke nomor sendiri',
          },
        },
      };
      throw error;
    }

    // 4. Receiver lookup or auto-provision
    let receiver = db.users.find((u) => u.phone.replace(/[\s-]/g, '') === cleanReceiverPhone);
    if (!receiver) {
      // Auto register recipient in mock universe if transferring to mock valid phone
      const newRecId = `user-${Date.now()}`;
      receiver = {
        id: newRecId,
        phone: req.receiverPhone,
        fullName: `User ${req.receiverPhone.slice(-4)}`,
        pin: '123456',
        createdAt: new Date().toISOString(),
      };
      db.users.push(receiver);
      db.wallets[newRecId] = {
        id: `wallet-${newRecId}`,
        userId: newRecId,
        balance: 0,
        currency: 'IDR',
        version: 1,
        updatedAt: new Date().toISOString(),
      };
    }

    let receiverWallet = db.wallets[receiver.id];
    if (!receiverWallet) {
      receiverWallet = {
        id: `wallet-${receiver.id}`,
        userId: receiver.id,
        balance: 0,
        currency: 'IDR',
        version: 1,
        updatedAt: new Date().toISOString(),
      };
      db.wallets[receiver.id] = receiverWallet;
    }

    // 5. Atomic balance update
    senderWallet.balance -= amount;
    senderWallet.version += 1;
    senderWallet.updatedAt = new Date().toISOString();

    receiverWallet.balance += amount;
    receiverWallet.version += 1;
    receiverWallet.updatedAt = new Date().toISOString();

    const reference = generateReference('TRF');
    const txId = `tx-${Date.now()}`;
    const nowIso = new Date().toISOString();

    const tx: Transaction = {
      id: txId,
      reference,
      type: 'TRANSFER',
      status: 'COMPLETED',
      senderId: sender.id,
      senderName: sender.fullName,
      senderPhone: sender.phone,
      receiverId: receiver.id,
      receiverName: receiver.fullName,
      receiverPhone: receiver.phone,
      amount,
      note: req.note || '',
      createdAt: nowIso,
      completedAt: nowIso,
      senderBalanceAfter: senderWallet.balance,
      receiverBalanceAfter: receiverWallet.balance,
    };

    db.transactions.unshift(tx);

    // 6. Push notifications to sender & receiver
    if (!db.notifications[sender.id]) db.notifications[sender.id] = [];
    db.notifications[sender.id].unshift({
      id: `notif-sent-${Date.now()}`,
      title: 'Transfer Berhasil',
      message: `Berhasil mengirim Rp ${new Intl.NumberFormat('id-ID').format(amount)} ke ${receiver.fullName}.`,
      type: 'TRANSFER_SENT',
      amount,
      timestamp: nowIso,
      read: false,
      reference,
    });

    if (!db.notifications[receiver.id]) db.notifications[receiver.id] = [];
    db.notifications[receiver.id].unshift({
      id: `notif-rcv-${Date.now()}`,
      title: 'Dana Diterima!',
      message: `${sender.fullName} mengirimkan saldo sebesar Rp ${new Intl.NumberFormat('id-ID').format(amount)}${req.note ? ` ("${req.note}")` : ''}.`,
      type: 'TRANSFER_RECEIVED',
      amount,
      timestamp: nowIso,
      read: false,
      reference,
    });

    await this.saveDb();

    return {
      transactionId: txId,
      reference,
      status: 'COMPLETED',
      amount,
      senderBalanceAfter: senderWallet.balance,
      receiverName: receiver.fullName,
      receiverPhone: receiver.phone,
      note: req.note,
    };
  }

  // Transactions

  public async getTransactions(
    userId: string,
    params: TransactionFilterParams = {}
  ): Promise<PageResponse<Transaction>> {
    await this.delay(200);
    const db = await this.getDb();
    const page = params.page || 0;
    const size = params.size || 20;

    let filtered = db.transactions.filter(
      (tx) => tx.senderId === userId || tx.receiverId === userId
    );

    filtered = filtered.map((tx) => this.forViewer(tx, userId));

    // Filter by type
    if (params.type && params.type !== 'ALL') {
      if (params.type === 'TOPUP') {
        filtered = filtered.filter((tx) => tx.type === 'TOPUP');
      } else if (params.type === 'TRANSFER_IN') {
        filtered = filtered.filter((tx) => tx.type === 'TRANSFER' && tx.receiverId === userId);
      } else if (params.type === 'TRANSFER_OUT') {
        filtered = filtered.filter((tx) => tx.type === 'TRANSFER' && tx.senderId === userId);
      }
    }

    // Filter by search query
    if (params.search && params.search.trim()) {
      const q = params.search.trim().toLowerCase();
      filtered = filtered.filter(
        (tx) =>
          tx.reference.toLowerCase().includes(q) ||
          (tx.note && tx.note.toLowerCase().includes(q)) ||
          (tx.senderName && tx.senderName.toLowerCase().includes(q)) ||
          (tx.senderPhone && tx.senderPhone.includes(q)) ||
          (tx.receiverName && tx.receiverName.toLowerCase().includes(q)) ||
          (tx.receiverPhone && tx.receiverPhone.includes(q))
      );
    }

    const totalElements = filtered.length;
    const totalPages = Math.ceil(totalElements / size) || 1;
    const items = filtered.slice(page * size, (page + 1) * size);

    return {
      items,
      page,
      size,
      totalElements,
      totalPages,
    };
  }

  private forViewer(tx: Transaction, userId: string): Transaction {
    return {
      ...tx,
      direction: tx.senderId === userId ? 'DEBIT' : 'CREDIT',
      senderBalanceAfter: tx.senderId === userId ? tx.senderBalanceAfter : undefined,
      receiverBalanceAfter: tx.receiverId === userId ? tx.receiverBalanceAfter : undefined,
    };
  }

  public async getTransactionById(userId: string, id: string): Promise<Transaction> {
    await this.delay(150);
    const db = await this.getDb();
    const found = db.transactions.find((tx) => tx.id === id || tx.reference === id);
    if (!found || (found.senderId !== userId && found.receiverId !== userId)) {
      throw new Error('Transaksi tidak ditemukan.');
    }
    return this.forViewer(found, userId);
  }

  // Notifications

  public async getNotifications(userId: string): Promise<NotificationItem[]> {
    await this.delay(100);
    const db = await this.getDb();
    return db.notifications[userId] || [];
  }

  public async markNotificationsAsRead(userId: string): Promise<void> {
    const db = await this.getDb();
    if (db.notifications[userId]) {
      db.notifications[userId].forEach((n) => (n.read = true));
      await this.saveDb();
    }
  }
}

export const mockService = new MockService();
